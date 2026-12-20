import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  setDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
  updateDoc,
  deleteField,
  Query,
  DocumentData,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../firebase/config";
import { Assignment, Submission, UserProfile } from "../types/ide";
import { hashPassword } from "./passwordHash";
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_SUBMISSIONS,
  INITIAL_USERS,
  sortAssignmentsByCurriculum,
} from "./seedData";

const LS_USERS_KEY = "chroma_py_users_v9";
const LS_ASSIGNMENTS_KEY = "chroma_py_assignments_v17_145";
const LS_SUBMISSIONS_KEY = "chroma_py_submissions_v11";
const LS_ASSIGNMENTS_CACHED_AT_KEY = "chroma_py_asgn_cache_time_v17";
// Cache 6 giờ ở localStorage: chỉ tốn 1 Read (__bundle__) khi hết hạn, có nút "Làm mới đề" cho học sinh khi cần cập nhật ngay
const ASSIGNMENTS_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const LS_USERS_CACHED_AT_KEY = "chroma_py_users_cache_time_v1";
const USERS_CACHE_TTL_MS = 30 * 60 * 1000;
const LS_SUBMISSIONS_DELTA_SYNC_AT_KEY = "chroma_py_subs_delta_sync_at_v1";
const LS_USER_SUBS_CACHED_AT_PREFIX = "chroma_py_user_subs_sync_v1_";
const USER_SUBS_CACHE_TTL_MS = 30 * 60 * 1000;
const userSubmissionsMemCache = new Map<
  string,
  { syncedAt: number; items: Submission[] }
>();

function computeLatestUpdatedAt(list: Submission[]): string {
  let max = "";
  for (const s of list) {
    const ts = s.updatedAt || "";
    if (ts && ts > max) {
      max = ts;
    }
  }
  return max || new Date().toISOString();
}

export function getLastSubmissionsSyncTime(): string | null {
  try {
    return localStorage.getItem(LS_SUBMISSIONS_DELTA_SYNC_AT_KEY);
  } catch {
    return null;
  }
}
/** Document gói toàn bộ danh sách bài tập vào 1 doc duy nhất (1 Read thay vì 145 Reads!) */
const ASSIGNMENTS_BUNDLE_DOC_ID = "__bundle__";
/** Document gói các bản chỉnh sửa & câu hỏi ôn tập tùy chỉnh của giáo viên (1 Read / 1 Write) */
export const QUIZ_OVERRIDES_DOC_ID = "__quiz_overrides__";
const isSystemAssignmentDocId = (id: string) =>
  id === ASSIGNMENTS_BUNDLE_DOC_ID || id === QUIZ_OVERRIDES_DOC_ID;

async function writeAssignmentsBundleToCloud(list: Assignment[]): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    const cleanItems = list
      .filter((a) => a.id && !isSystemAssignmentDocId(a.id))
      .map((a) => stripUndefined(a));
    await setDoc(doc(db, "assignments", ASSIGNMENTS_BUNDLE_DOC_ID), {
      items: cleanItems,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("[Firestore] Không thể cập nhật __bundle__ bài tập:", err);
  }
}

/**
 * Đọc trực tiếp từ Firestore Server khi forceServer = true (tránh bị dính IndexedDB cache cũ),
 * tự động fallback sang getDocs() khi mất mạng.
 */
async function fetchDocs(
  q: Query<DocumentData>,
  forceServer: boolean = false
) {
  if (forceServer) {
    try {
      return await getDocsFromServer(q);
    } catch (err) {
      console.warn("[Firestore] getDocsFromServer failed, fallback to cache:", err);
    }
  }
  return await getDocs(q);
}

function normalizeUserDoc(d: QueryDocumentSnapshot<DocumentData>): UserProfile {
  const data = d.data() as Partial<UserProfile>;
  return {
    ...(data as UserProfile),
    uid: data.uid || d.id,
  };
}

function normalizeSubmissionDoc(
  d: QueryDocumentSnapshot<DocumentData>
): Submission {
  const data = d.data() as Partial<Submission>;
  const id = data.id || d.id;
  let userId = data.userId || "";
  let assignmentId = data.assignmentId || "";
  if ((!userId || !assignmentId) && id.includes("_asgn_")) {
    const idx = id.indexOf("_asgn_");
    userId = userId || id.slice(0, idx);
    assignmentId = assignmentId || id.slice(idx + 1);
  }
  return {
    ...(data as Submission),
    id,
    userId,
    assignmentId,
    updatedAt: data.updatedAt || "",
  };
}

function sortSubmissionsDesc(list: Submission[]): Submission[] {
  return [...list].sort((a, b) =>
    (b.updatedAt || "").localeCompare(a.updatedAt || "")
  );
}

/**
 * Firestore từ chối mọi trường có giá trị `undefined` (lỗi invalid-argument),
 * khiến cả lần ghi thất bại và chỉ còn lưu được ở localStorage.
 * Loại bỏ các trường undefined trước khi ghi để đồng bộ đám mây luôn thành công.
 */
function stripUndefined<T extends object>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out as T;
}

/** Bài tập đã bị giáo viên xoá được giữ lại dạng "bia mộ" (deleted: true)
 * để bộ đồng bộ không tự động khôi phục lại bài mẫu từ mã nguồn. */
const isActiveAssignment = (a: Assignment) => !a.deleted;

function readLocalList<T>(key: string): T[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalList<T>(key: string, list: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (err) {
    console.warn("[LocalStore] Không thể ghi localStorage:", err);
  }
}

function ensureLocalSeed() {
  // Dọn dẹp cache cũ nếu có
  [
    "chroma_py_assignments_v10",
    "chroma_py_assignments_v11",
    "chroma_py_assignments_v12",
    "chroma_py_assignments_v13",
    "chroma_py_assignments_v14_145",
    "chroma_py_assignments_v15_145",
    "chroma_py_assignments_v16_145",
    "chroma_py_asgn_cache_time",
    "chroma_py_asgn_cache_time_v14",
    "chroma_py_asgn_cache_time_v15",
    "chroma_py_asgn_cache_time_v16",
  ].forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch {}
  });

  if (!localStorage.getItem(LS_USERS_KEY)) {
    localStorage.setItem(LS_USERS_KEY, JSON.stringify(INITIAL_USERS));
  }

  const storedAsgns = localStorage.getItem(LS_ASSIGNMENTS_KEY);
  if (!storedAsgns) {
    writeLocalList(LS_ASSIGNMENTS_KEY, INITIAL_ASSIGNMENTS);
  } else {
    const parsed = readLocalList<Assignment>(LS_ASSIGNMENTS_KEY);
    const existingIds = new Set(parsed.map((a) => a.id));
    const missing = INITIAL_ASSIGNMENTS.filter((a) => !existingIds.has(a.id));
    if (missing.length > 0) {
      writeLocalList(LS_ASSIGNMENTS_KEY, [...parsed, ...missing]);
    }
  }

  if (!localStorage.getItem(LS_SUBMISSIONS_KEY)) {
    localStorage.setItem(
      LS_SUBMISSIONS_KEY,
      JSON.stringify(INITIAL_SUBMISSIONS)
    );
  }
}

ensureLocalSeed();

/**
 * Push all 22 Tin học 10 assignments & sample users into live Cloud Firestore
 */
export async function seedCloudFirestoreData(): Promise<{
  success: boolean;
  count: number;
  error?: string;
}> {
  if (!isFirebaseConfigured || !db) {
    return {
      success: false,
      count: 0,
      error: "Chưa cấu hình khóa kết nối Firebase.",
    };
  }

  try {
    let batch = writeBatch(db);
    let ops = 0;
    const flush = async () => {
      if (ops > 0) {
        await batch.commit();
        batch = writeBatch(db!);
        ops = 0;
      }
    };

    for (const user of INITIAL_USERS) {
      // Không ghi đè tài khoản đã tồn tại (tránh reset mật khẩu giáo viên đã đổi)
      const existing = await getDoc(doc(db, "users", user.uid));
      if (existing.exists()) continue;
      // Không bao giờ đẩy mật khẩu dạng rõ lên Cloud — chỉ lưu bản băm
      const { password, ...rest } = user;
      const passwordHash = password ? await hashPassword(user.uid, password) : undefined;
      batch.set(doc(db, "users", user.uid), stripUndefined({ ...rest, passwordHash }), { merge: true });
      if (++ops >= 450) await flush();
    }

    for (const asgn of INITIAL_ASSIGNMENTS) {
      // deleted: false — khôi phục cả các bài mẫu đã bị xoá mềm
      batch.set(doc(db, "assignments", asgn.id), stripUndefined({ ...asgn, deleted: false }), { merge: true });
      if (++ops >= 450) await flush();
    }

    for (const sub of INITIAL_SUBMISSIONS) {
      batch.set(doc(db, "submissions", sub.id), stripUndefined(sub), { merge: true });
      if (++ops >= 450) await flush();
    }

    await flush();
    await writeAssignmentsBundleToCloud(INITIAL_ASSIGNMENTS);
    writeLocalList(LS_ASSIGNMENTS_KEY, INITIAL_ASSIGNMENTS);
    localStorage.setItem(LS_ASSIGNMENTS_CACHED_AT_KEY, Date.now().toString());
    return {
      success: true,
      count: INITIAL_ASSIGNMENTS.length,
    };
  } catch (err: any) {
    console.error("[Firestore] Seed Cloud Firestore Error:", err);
    return {
      success: false,
      count: 0,
      error: err?.message || String(err),
    };
  }
}

// --- USERS COLLECTION (docId = uid) ---

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }
    } catch (err) {
      console.warn("[Firestore] Fallback to local user lookup:", err);
    }
  }

  ensureLocalSeed();
  const users: UserProfile[] = JSON.parse(
    localStorage.getItem(LS_USERS_KEY) || "[]"
  );
  return users.find((u) => u.uid === uid) || null;
}

export async function upsertUserProfile(profile: UserProfile): Promise<void> {
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, "users", profile.uid), stripUndefined(profile), { merge: true });
    } catch (err) {
      console.warn("[Firestore] Fallback to local user save:", err);
    }
  }

  ensureLocalSeed();
  const users: UserProfile[] = JSON.parse(
    localStorage.getItem(LS_USERS_KEY) || "[]"
  );
  const idx = users.findIndex((u) => u.uid === profile.uid);
  // Hợp nhất như `merge: true` để không làm mất passwordHash khi lưu hồ sơ phiên
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...stripUndefined(profile) };
  } else {
    users.push(stripUndefined(profile));
  }
  writeLocalList(LS_USERS_KEY, users);
}

/**
 * Ghi mật khẩu đã băm và xoá hẳn trường mật khẩu dạng rõ (nếu có) của tài khoản.
 */
export async function setUserPasswordHash(
  uid: string,
  passwordHash: string
): Promise<void> {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, "users", uid), {
        passwordHash,
        password: deleteField(),
      });
    } catch (err) {
      console.warn("[Firestore] Fallback to local password update:", err);
    }
  }
  ensureLocalSeed();
  const users = readLocalList<UserProfile>(LS_USERS_KEY);
  const idx = users.findIndex((u) => u.uid === uid);
  if (idx >= 0) {
    const { password: _legacy, ...rest } = users[idx];
    users[idx] = { ...rest, passwordHash };
    writeLocalList(LS_USERS_KEY, users);
  }
}

export async function deleteUserById(uid: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, "users", uid));
    } catch (err) {
      console.warn("[Firestore] Fallback to local user delete:", err);
    }
  }

  ensureLocalSeed();
  const users: UserProfile[] = JSON.parse(
    localStorage.getItem(LS_USERS_KEY) || "[]"
  );
  const filtered = users.filter((u) => u.uid !== uid);
  localStorage.setItem(LS_USERS_KEY, JSON.stringify(filtered));
}

/**
 * Tìm tài khoản theo username bằng truy vấn có điều kiện —
 * không tải toàn bộ danh sách người dùng về trình duyệt khi đăng nhập.
 */
export async function findUserByUsername(
  username: string
): Promise<UserProfile | null> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(
        query(collection(db, "users"), where("username", "==", username))
      );
      if (!snap.empty) return snap.docs[0].data() as UserProfile;
      return null;
    } catch (err) {
      console.warn("[Firestore] Fallback to local username lookup:", err);
    }
  }
  ensureLocalSeed();
  return (
    readLocalList<UserProfile>(LS_USERS_KEY).find(
      (u) => (u.username || "").toLowerCase() === username
    ) || null
  );
}

export async function getAllUsers(forceServer: boolean = false): Promise<UserProfile[]> {
  if (!forceServer) {
    const cachedAt = parseInt(
      localStorage.getItem(LS_USERS_CACHED_AT_KEY) || "0",
      10
    );
    if (cachedAt > 0 && Date.now() - cachedAt < USERS_CACHE_TTL_MS) {
      const cached = readLocalList<UserProfile>(LS_USERS_KEY);
      if (cached.length > 0) {
        return cached;
      }
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      const snap = await fetchDocs(collection(db, "users"), forceServer);
      if (!snap.empty) {
        const users = snap.docs.map(normalizeUserDoc);
        writeLocalList(LS_USERS_KEY, users);
        localStorage.setItem(LS_USERS_CACHED_AT_KEY, Date.now().toString());
        return users;
      } else {
        const seeded = await seedCloudFirestoreData();
        if (seeded.success) {
          writeLocalList(LS_USERS_KEY, INITIAL_USERS);
          localStorage.setItem(LS_USERS_CACHED_AT_KEY, Date.now().toString());
          return INITIAL_USERS;
        }
      }
    } catch (err) {
      console.warn("[Firestore] Fallback to local users list:", err);
    }
  }

  ensureLocalSeed();
  return JSON.parse(localStorage.getItem(LS_USERS_KEY) || "[]");
}

// --- ASSIGNMENTS COLLECTION (docId = auto-generated or custom slug) ---

/**
 * Hợp nhất danh sách bài từ nguồn (Firestore/localStorage) với bài mẫu trong mã nguồn:
 * - Bổ sung bài mẫu CHƯA từng tồn tại (kể cả dạng bia mộ đã xoá).
 * - Tự động cập nhật bài mẫu đã có (chưa bị xoá mềm) nếu mã nguồn có seedRevision mới hơn.
 */
function mergeWithSeed(list: Assignment[]): {
  all: Assignment[];
  toSync: Assignment[];
} {
  const seedMap = new Map(INITIAL_ASSIGNMENTS.map((a) => [a.id, a]));
  const existingIds = new Set<string>();
  const toSync: Assignment[] = [];

  const updatedList = list.map((item) => {
    existingIds.add(item.id);
    const seed = seedMap.get(item.id);
    // Tuyệt đối KHÔNG ghi đè các bài giáo viên đã tự chỉnh sửa (qua cờ customizedByAdmin hoặc đã đổi tiêu đề sang bài khác)
    const isAdminCustomized =
      Boolean(item.customizedByAdmin) ||
      (Boolean(seed) &&
        Boolean(item.title) &&
        item.title.trim() !== seed!.title.trim());

    if (
      seed &&
      !item.deleted &&
      !isAdminCustomized &&
      (seed.seedRevision || 0) > (item.seedRevision || 0)
    ) {
      const upgraded: Assignment = { ...seed, deleted: false };
      toSync.push(upgraded);
      return upgraded;
    }
    return item;
  });

  const missing = INITIAL_ASSIGNMENTS.filter((a) => !existingIds.has(a.id));
  if (missing.length > 0) {
    toSync.push(...missing);
  }

  return { all: missing.length > 0 ? [...updatedList, ...missing] : updatedList, toSync };
}

function activeSorted(list: Assignment[]): Assignment[] {
  return sortAssignmentsByCurriculum(list.filter(isActiveAssignment));
}

async function syncSeedUpdatesToCloud(toSync: Assignment[]) {
  if (!db || toSync.length === 0) return;
  try {
    let batch = writeBatch(db);
    let ops = 0;
    for (const asgn of toSync) {
      batch.set(doc(db, "assignments", asgn.id), stripUndefined({ ...asgn, deleted: false }), { merge: true });
      if (++ops >= 450) {
        await batch.commit();
        batch = writeBatch(db);
        ops = 0;
      }
    }
    if (ops > 0) await batch.commit();
  } catch (syncErr) {
    console.warn("[Firestore] Lỗi tự động đồng bộ bài tập mới lên Cloud:", syncErr);
  }
}

export async function getAssignments(
  forceRefresh: boolean = false,
  allowCloudSeedSync: boolean = false
): Promise<Assignment[]> {
  ensureLocalSeed();

  // 1. Cache cục bộ (TTL: 6 giờ) để tiết kiệm tối đa lượt đọc Firestore cho học sinh
  if (!forceRefresh) {
    const cachedAt = parseInt(
      localStorage.getItem(LS_ASSIGNMENTS_CACHED_AT_KEY) || "0",
      10
    );
    if (cachedAt && Date.now() - cachedAt < ASSIGNMENTS_CACHE_TTL_MS) {
      const cached = readLocalList<Assignment>(LS_ASSIGNMENTS_KEY);
      if (cached.length > 0) {
        const { all, toSync } = mergeWithSeed(cached);
        if (toSync.length > 0) {
          writeLocalList(LS_ASSIGNMENTS_KEY, all);
          if (allowCloudSeedSync && isFirebaseConfigured && db) {
            void syncSeedUpdatesToCloud(toSync);
            void writeAssignmentsBundleToCloud(all);
          }
        }
        return activeSorted(all);
      }
    }
  }

  // 2. Ưu tiên đọc 1 document __bundle__ (CHỈ 1 READ thay vì 145 Reads!)
  if (isFirebaseConfigured && db) {
    try {
      const bundleRef = doc(db, "assignments", ASSIGNMENTS_BUNDLE_DOC_ID);
      let bundleSnap = null;
      try {
        bundleSnap = forceRefresh
          ? await getDocFromServer(bundleRef)
          : await getDoc(bundleRef);
      } catch {
        bundleSnap = await getDoc(bundleRef);
      }

      if (bundleSnap && bundleSnap.exists()) {
        const bundleData = bundleSnap.data() as { items?: Assignment[] };
        if (Array.isArray(bundleData?.items) && bundleData.items.length > 0) {
          const { all, toSync } = mergeWithSeed(bundleData.items);
          if (allowCloudSeedSync && toSync.length > 0) {
            void syncSeedUpdatesToCloud(toSync);
            void writeAssignmentsBundleToCloud(all);
          }
          writeLocalList(LS_ASSIGNMENTS_KEY, all);
          localStorage.setItem(LS_ASSIGNMENTS_CACHED_AT_KEY, Date.now().toString());
          return activeSorted(all);
        }
      }

      // Fallback nếu __bundle__ chưa được tạo trên Cloud: đọc collection rồi tạo __bundle__
      const snap = await fetchDocs(collection(db, "assignments"), forceRefresh);
      const rawList = snap.docs
        .filter((d) => !isSystemAssignmentDocId(d.id))
        .map((d) => ({
          ...(d.data() as Assignment),
          id: d.id,
        }));
      if (rawList.length > 0) {
        const { all, toSync } = mergeWithSeed(rawList);

        if (allowCloudSeedSync && toSync.length > 0) {
          void syncSeedUpdatesToCloud(toSync);
        }
        // Tự tạo __bundle__ một lần để các lượt tải sau chỉ tốn 1 Read
        void writeAssignmentsBundleToCloud(all);

        writeLocalList(LS_ASSIGNMENTS_KEY, all);
        localStorage.setItem(LS_ASSIGNMENTS_CACHED_AT_KEY, Date.now().toString());
        return activeSorted(all);
      }
      // Cloud trống: chỉ tự seed ở lần kết nối đầu tiên
      const seeded = await seedCloudFirestoreData();
      if (seeded.success) {
        localStorage.setItem(LS_ASSIGNMENTS_CACHED_AT_KEY, Date.now().toString());
        return activeSorted(INITIAL_ASSIGNMENTS);
      }
    } catch (err) {
      console.warn("[Firestore] Fallback to local assignments:", err);
    }
  }

  return activeSorted(mergeWithSeed(readLocalList<Assignment>(LS_ASSIGNMENTS_KEY)).all);
}

export async function syncAssignmentsFromCloud(): Promise<{
  success: boolean;
  count: number;
  assignments?: Assignment[];
  error?: string;
}> {
  if (!isFirebaseConfigured || !db) {
    return {
      success: false,
      count: 0,
      error: "Chưa cấu hình khóa kết nối Firebase.",
    };
  }

  try {
    const snap = await fetchDocs(collection(db, "assignments"), true);
    const rawList = snap.docs
      .filter((d) => !isSystemAssignmentDocId(d.id))
      .map((d) => ({
        ...(d.data() as Assignment),
        id: d.id,
      }));
    const { all, toSync } = mergeWithSeed(rawList);
    if (toSync.length > 0) {
      await syncSeedUpdatesToCloud(toSync);
    }
    await writeAssignmentsBundleToCloud(all);
    writeLocalList(LS_ASSIGNMENTS_KEY, all);
    localStorage.setItem(LS_ASSIGNMENTS_CACHED_AT_KEY, Date.now().toString());
    const active = activeSorted(all);
    return {
      success: true,
      count: active.length,
      assignments: active,
    };
  } catch (err: any) {
    return {
      success: false,
      count: 0,
      error: err?.message || String(err),
    };
  }
}

/**
 * Đồng bộ đầy đủ cả 3 bảng (assignments, users, submissions) trực tiếp từ Firestore Server
 * và trả về dữ liệu để tránh double-fetch.
 */
export async function syncAllFromCloud(): Promise<{
  success: boolean;
  assignmentsCount: number;
  usersCount: number;
  submissionsCount: number;
  assignments?: Assignment[];
  users?: UserProfile[];
  submissions?: Submission[];
  error?: string;
}> {
  if (!isFirebaseConfigured || !db) {
    return {
      success: false,
      assignmentsCount: 0,
      usersCount: 0,
      submissionsCount: 0,
      error: "Chưa cấu hình khóa kết nối Firebase.",
    };
  }

  try {
    const [asgnRes, users, submissions] = await Promise.all([
      syncAssignmentsFromCloud(),
      getAllUsers(true),
      getAllSubmissions(true),
    ]);
    if (!asgnRes.success) {
      return {
        success: false,
        assignmentsCount: 0,
        usersCount: users.length,
        submissionsCount: submissions.length,
        error: asgnRes.error,
      };
    }
    return {
      success: true,
      assignmentsCount: asgnRes.count,
      usersCount: users.length,
      submissionsCount: submissions.length,
      assignments: asgnRes.assignments,
      users,
      submissions,
    };
  } catch (err: any) {
    return {
      success: false,
      assignmentsCount: 0,
      usersCount: 0,
      submissionsCount: 0,
      error: err?.message || String(err),
    };
  }
}

export async function pushAssignmentsToCloud(
  currentAssignments: Assignment[]
): Promise<{
  success: boolean;
  count: number;
  error?: string;
}> {
  if (!isFirebaseConfigured || !db) {
    return {
      success: false,
      count: 0,
      error: "Chưa cấu hình khóa kết nối Firebase.",
    };
  }

  try {
    // 1. Fetch remote docs and delete any that are not in currentAssignments
    const snap = await getDocs(collection(db, "assignments"));
    const currentIdSet = new Set(currentAssignments.map((a) => a.id));

    const deletedAt = new Date().toISOString();
    const tombstones: Assignment[] = [];
    // Ghi theo lô (tối đa 450 thao tác/lô, giới hạn Firestore là 500) thay vì từng request
    let batch = writeBatch(db);
    let ops = 0;
    const flush = async () => {
      if (ops > 0) {
        await batch.commit();
        batch = writeBatch(db!);
        ops = 0;
      }
    };

    for (const remoteDoc of snap.docs) {
      if (isSystemAssignmentDocId(remoteDoc.id)) continue;
      const data = remoteDoc.data() as Assignment;
      if (!currentIdSet.has(remoteDoc.id)) {
        const tomb = { ...data, id: remoteDoc.id, deleted: true, deletedAt: data.deletedAt || deletedAt };
        tombstones.push(tomb);
        if (!data.deleted) {
          batch.set(doc(db, "assignments", remoteDoc.id), { deleted: true, deletedAt }, { merge: true });
          if (++ops >= 450) await flush();
        }
      }
    }

    // 2. Set/merge all current assignments to Firestore
    for (const asgn of currentAssignments) {
      batch.set(
        doc(db, "assignments", asgn.id),
        stripUndefined({ ...asgn, deleted: false }),
        { merge: true }
      );
      if (++ops >= 450) await flush();
    }
    await flush();

    // 3. Update local storage & 1-doc __bundle__ with sorted list (kèm bia mộ)
    const sorted = sortAssignmentsByCurriculum(currentAssignments);
    const fullList = [...sorted, ...tombstones];
    await writeAssignmentsBundleToCloud(fullList);
    writeLocalList(LS_ASSIGNMENTS_KEY, fullList);
    localStorage.setItem(LS_ASSIGNMENTS_CACHED_AT_KEY, Date.now().toString());

    return {
      success: true,
      count: sorted.length,
    };
  } catch (err: any) {
    return {
      success: false,
      count: 0,
      error: err?.message || String(err),
    };
  }
}

export async function saveAssignment(assignment: Assignment): Promise<Assignment> {
  const id =
    assignment.id ||
    `asgn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const payload: Assignment = {
    ...assignment,
    id,
    deleted: false,
    customizedByAdmin: true,
    seedRevision: Math.max(assignment.seedRevision || 0, 999),
    createdAt: assignment.createdAt || new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, "assignments", id), stripUndefined(payload), { merge: true });
    } catch (err) {
      console.warn("[Firestore] Fallback to local assignment save:", err);
    }
  }

  ensureLocalSeed();
  const list: Assignment[] = JSON.parse(
    localStorage.getItem(LS_ASSIGNMENTS_KEY) || "[]"
  );
  const idx = list.findIndex((a) => a.id === id);
  if (idx >= 0) {
    list[idx] = payload;
  } else {
    list.push(payload);
  }
  localStorage.setItem(LS_ASSIGNMENTS_KEY, JSON.stringify(list));
  localStorage.setItem(LS_ASSIGNMENTS_CACHED_AT_KEY, Date.now().toString());
  await writeAssignmentsBundleToCloud(list);
  return payload;
}

export async function deleteAssignmentById(assignmentId: string): Promise<void> {
  const deletedAt = new Date().toISOString();
  if (isFirebaseConfigured && db) {
    try {
      // Xoá mềm: giữ "bia mộ" để bài mẫu không tự hồi sinh ở lần đồng bộ sau
      await setDoc(
        doc(db, "assignments", assignmentId),
        { id: assignmentId, deleted: true, deletedAt },
        { merge: true }
      );
    } catch (err) {
      console.warn("[Firestore] Fallback to local assignment delete:", err);
    }
  }

  ensureLocalSeed();
  const list = readLocalList<Assignment>(LS_ASSIGNMENTS_KEY);
  const idx = list.findIndex((a) => a.id === assignmentId);
  if (idx >= 0) {
    list[idx] = { ...list[idx], deleted: true, deletedAt };
  }
  writeLocalList(LS_ASSIGNMENTS_KEY, list);
  localStorage.setItem(LS_ASSIGNMENTS_CACHED_AT_KEY, Date.now().toString());
  await writeAssignmentsBundleToCloud(list);
}

// --- SUBMISSIONS COLLECTION (docId = ${uid}_${assignmentId}) ---

export async function getSubmission(
  userId: string,
  assignmentId: string
): Promise<Submission | null> {
  const docId = `${userId}_${assignmentId}`;

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, "submissions", docId));
      if (snap.exists()) {
        return snap.data() as Submission;
      }
    } catch (err) {
      console.warn("[Firestore] Fallback to local submission read:", err);
    }
  }

  ensureLocalSeed();
  const list: Submission[] = JSON.parse(
    localStorage.getItem(LS_SUBMISSIONS_KEY) || "[]"
  );
  return list.find((s) => s.id === docId) || null;
}

export async function saveSubmission(
  submission: Submission
): Promise<Submission & { _cloudSyncFailed?: boolean }> {
  const docId = `${submission.userId}_${submission.assignmentId}`;
  const payload: Submission = stripUndefined({
    ...submission,
    id: docId,
    updatedAt: new Date().toISOString(),
  });

  let cloudSyncFailed = false;
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, "submissions", docId), stripUndefined(payload), { merge: true });
    } catch (err) {
      cloudSyncFailed = true;
      console.warn("[Firestore] Fallback to local submission write:", err);
    }
  }

  ensureLocalSeed();
  const list: Submission[] = JSON.parse(
    localStorage.getItem(LS_SUBMISSIONS_KEY) || "[]"
  );
  const idx = list.findIndex((s) => s.id === docId);
  // Hợp nhất giống `merge: true` của Firestore: giữ lại passedCount/totalCount cũ
  // khi lần lưu tự động không gửi kèm kết quả chấm.
  const merged: Submission = idx >= 0 ? { ...list[idx], ...payload } : payload;
  if (idx >= 0) {
    list[idx] = merged;
  } else {
    list.unshift(merged);
  }
  writeLocalList(LS_SUBMISSIONS_KEY, list);

  // Đồng bộ memory cache & timestamp để chuyển trang /blueprint <-> /workspace không tốn thêm Read
  const cachedEntry = userSubmissionsMemCache.get(submission.userId);
  if (cachedEntry) {
    const nextItems = [...cachedEntry.items];
    const memIdx = nextItems.findIndex((s) => s.id === docId);
    if (memIdx >= 0) {
      nextItems[memIdx] = merged;
    } else {
      nextItems.unshift(merged);
    }
    userSubmissionsMemCache.set(submission.userId, {
      syncedAt: cachedEntry.syncedAt,
      items: sortSubmissionsDesc(nextItems),
    });
  } else {
    const userItems = sortSubmissionsDesc(
      list.filter((s) => s.userId === submission.userId)
    );
    userSubmissionsMemCache.set(submission.userId, {
      syncedAt: Date.now(),
      items: userItems,
    });
  }
  const userSyncKey = LS_USER_SUBS_CACHED_AT_PREFIX + submission.userId;
  if (localStorage.getItem(userSyncKey)) {
    localStorage.setItem(userSyncKey, Date.now().toString());
  }

  return cloudSyncFailed ? { ...merged, _cloudSyncFailed: true } : merged;
}

export async function getAllSubmissions(
  forceServer: boolean = false
): Promise<Submission[]> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await fetchDocs(collection(db, "submissions"), forceServer);
      const list = sortSubmissionsDesc(snap.docs.map(normalizeSubmissionDoc));
      writeLocalList(LS_SUBMISSIONS_KEY, list);
      localStorage.setItem(
        LS_SUBMISSIONS_DELTA_SYNC_AT_KEY,
        computeLatestUpdatedAt(list)
      );
      return list;
    } catch (err) {
      console.warn("[Firestore] Fallback to local submissions list:", err);
    }
  }

  ensureLocalSeed();
  return sortSubmissionsDesc(
    readLocalList<Submission>(LS_SUBMISSIONS_KEY)
  );
}

/**
 * Đồng bộ gia tăng (Delta Sync) bảng submissions cho Admin bằng truy vấn 1 trường `updatedAt > lastSyncIso`
 * (KHÔNG cần composite index trong Firestore). Tự động fallback tải toàn bộ ở lần đầu hoặc khi `forceFull = true`.
 */
export async function getSubmissionsDelta(
  forceFull: boolean = false
): Promise<{
  submissions: Submission[];
  fetchedCount: number;
  mode: "full" | "delta" | "cache";
  lastSyncedAt: string | null;
}> {
  if (!isFirebaseConfigured || !db) {
    ensureLocalSeed();
    return {
      submissions: sortSubmissionsDesc(
        readLocalList<Submission>(LS_SUBMISSIONS_KEY)
      ),
      fetchedCount: 0,
      mode: "cache",
      lastSyncedAt: getLastSubmissionsSyncTime(),
    };
  }

  const lastSyncIso = getLastSubmissionsSyncTime();
  const cached = readLocalList<Submission>(LS_SUBMISSIONS_KEY);

  if (!forceFull && lastSyncIso && cached.length > 0) {
    try {
      const q = query(
        collection(db, "submissions"),
        where("updatedAt", ">", lastSyncIso)
      );
      const snap = await fetchDocs(q, true);
      const incoming = snap.docs.map(normalizeSubmissionDoc);

      const mergedMap = new Map<string, Submission>();
      for (const s of cached) {
        if (s.id) mergedMap.set(s.id, s);
      }
      for (const s of incoming) {
        if (s.id) mergedMap.set(s.id, s);
      }
      const merged = sortSubmissionsDesc(Array.from(mergedMap.values()));
      writeLocalList(LS_SUBMISSIONS_KEY, merged);

      let nextSyncIso = lastSyncIso;
      for (const s of incoming) {
        const ts = s.updatedAt || "";
        if (ts && ts > nextSyncIso) {
          nextSyncIso = ts;
        }
      }
      localStorage.setItem(LS_SUBMISSIONS_DELTA_SYNC_AT_KEY, nextSyncIso);

      return {
        submissions: merged,
        fetchedCount: incoming.length,
        mode: "delta",
        lastSyncedAt: nextSyncIso,
      };
    } catch (err) {
      console.warn(
        "[Firestore] Delta sync submissions failed, fallback to cache:",
        err
      );
      return {
        submissions: sortSubmissionsDesc(cached),
        fetchedCount: 0,
        mode: "cache",
        lastSyncedAt: lastSyncIso,
      };
    }
  }

  const all = await getAllSubmissions(true);
  return {
    submissions: all,
    fetchedCount: all.length,
    mode: "full",
    lastSyncedAt: getLastSubmissionsSyncTime(),
  };
}

/**
 * Tải riêng bài nộp của 1 lớp học bằng truy vấn 1 trường `userClassName == className`
 * (KHÔNG cần composite index trong Firestore) và hợp nhất vào cache local.
 */
export async function getSubmissionsByClass(
  className: string,
  forceServer: boolean = true
): Promise<{ submissions: Submission[]; fetchedCount: number }> {
  const cached = readLocalList<Submission>(LS_SUBMISSIONS_KEY);

  if (!isFirebaseConfigured || !db) {
    ensureLocalSeed();
    return {
      submissions: sortSubmissionsDesc(cached),
      fetchedCount: 0,
    };
  }

  try {
    const q = query(
      collection(db, "submissions"),
      where("userClassName", "==", className)
    );
    const snap = await fetchDocs(q, forceServer);
    const incoming = snap.docs.map(normalizeSubmissionDoc);

    const mergedMap = new Map<string, Submission>();
    for (const s of cached) {
      if (s.id) mergedMap.set(s.id, s);
    }
    for (const s of incoming) {
      if (s.id) mergedMap.set(s.id, s);
    }
    const mergedAll = sortSubmissionsDesc(Array.from(mergedMap.values()));
    writeLocalList(LS_SUBMISSIONS_KEY, mergedAll);

    return {
      submissions: mergedAll,
      fetchedCount: incoming.length,
    };
  } catch (err) {
    console.warn(
      `[Firestore] Fetch submissions for class ${className} failed, fallback to local:`,
      err
    );
    return {
      submissions: sortSubmissionsDesc(cached),
      fetchedCount: 0,
    };
  }
}

export async function getUserSubmissions(
  userId: string,
  forceServer: boolean = false
): Promise<Submission[]> {
  const syncKey = LS_USER_SUBS_CACHED_AT_PREFIX + userId;

  if (!forceServer) {
    const memEntry = userSubmissionsMemCache.get(userId);
    if (memEntry && Date.now() - memEntry.syncedAt < USER_SUBS_CACHE_TTL_MS) {
      return memEntry.items;
    }

    const cachedAt = parseInt(localStorage.getItem(syncKey) || "0", 10);
    if (cachedAt > 0 && Date.now() - cachedAt < USER_SUBS_CACHE_TTL_MS) {
      const cachedSubs = sortSubmissionsDesc(
        readLocalList<Submission>(LS_SUBMISSIONS_KEY).filter(
          (s) => s.userId === userId
        )
      );
      userSubmissionsMemCache.set(userId, {
        syncedAt: cachedAt,
        items: cachedSubs,
      });
      return cachedSubs;
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      // Query 1 trường userId giúp chỉ đọc đúng bài nộp của học sinh, không đọc toàn trường
      const q = query(
        collection(db, "submissions"),
        where("userId", "==", userId)
      );
      const snap = await fetchDocs(q, forceServer);
      const remoteSubs = sortSubmissionsDesc(snap.docs.map(normalizeSubmissionDoc));

      // Mirror bài nộp của học sinh này vào localStorage + memory cache để đồng nhất với Cloud
      const localOthers = readLocalList<Submission>(LS_SUBMISSIONS_KEY).filter(
        (s) => s.userId !== userId
      );
      writeLocalList(LS_SUBMISSIONS_KEY, [...remoteSubs, ...localOthers]);
      const now = Date.now();
      localStorage.setItem(syncKey, now.toString());
      userSubmissionsMemCache.set(userId, {
        syncedAt: now,
        items: remoteSubs,
      });
      return remoteSubs;
    } catch (err) {
      console.warn("[Firestore] Query user submissions error, fallback to local:", err);
    }
  }

  ensureLocalSeed();
  const list: Submission[] = JSON.parse(
    localStorage.getItem(LS_SUBMISSIONS_KEY) || "[]"
  );
  return sortSubmissionsDesc(list.filter((s) => s.userId === userId));
}
