require("dotenv").config();
const { MongoClient, ServerApiVersion } = require("mongodb");
const dns = require("node:dns");
const institutionConfig = require("./institutionConfig");

try {
  dns.setDefaultResultOrder("ipv4first");
} catch (_) {}

const getMongoUri = () => process.env.MONGODB_URI;

const clientOptions = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: false,
    deprecationErrors: true,
  },
  serverSelectionTimeoutMS: 8000,
  connectTimeoutMS: 8000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
};

let client = null;
let database = null;
let collections = {};
let connectPromise = null;
let indexesInitialized = false;

function getMongoClient() {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }
  if (!client || client.s?.hasBeenClosed) {
    client = new MongoClient(uri, clientOptions);
  }
  return client;
}

function buildCollections(db) {
  return {
    admissionCollection: db.collection("admissions"),
    countersCollection: db.collection("counters"),
    studentsCollection: db.collection("students"),
    deletedIdsCollection: db.collection("deleted_student_ids"),
    galleryCollection: db.collection("gallery"),
    settingsCollection: db.collection("settings"),
    fundsCollection: db.collection("finance_funds"),
    feeStructuresCollection: db.collection("fee_structures"),
    receiptsCollection: db.collection("finance_receipts"),
    marksCollection: db.collection("marks"),
    examsCollection: db.collection("exams"),
    feesCollection: db.collection("fees"),
    routinesCollection: db.collection("routine"),
    seatPlansCollection: db.collection("seat_plan"),
    financeIncomesCollection: db.collection("finance_incomes"),
    financeExpensesCollection: db.collection("finance_expenses"),
    financeAdvancesCollection: db.collection("finance_advances"),
    financeCategoriesCollection: db.collection("finance_categories"),
    financeDueVouchersCollection: db.collection("finance_due_vouchers"),
    teachersCollection: db.collection("teachers"),
    usersCollection: db.collection("user"),
    accountsCollection: db.collection("account"),
    verificationTokensCollection: db.collection("verification_tokens"),
    syllabusCollection: db.collection("syllabus"),
    studentAttendanceCollection: db.collection("students_attendance"),
    staffCollection: db.collection("staff"),
    staffAttendanceCollection: db.collection("staffattendance"),
    teacherAttendanceCollection: db.collection("teacherattendance"),
    offDaysCollection: db.collection("attendance_off_days"),
    teacherLeavesCollection: db.collection("teacher_leaves"),
    parentFeedbacksCollection: db.collection("parent_feedbacks"),
    noticesCollection: db.collection("notices"),
    classTeacherAssignmentsCollection: db.collection(
      "class_teacher_assignments",
    ),
    auditLogsCollection: db.collection("audit_logs"),
    certificatesCollection: db.collection("certificates"),
    leaveApplicationsCollection: db.collection("leave_applications"),
  };
}

function ensureIndexesOnce(cols) {
  if (indexesInitialized) return;
  indexesInitialized = true;

  // ডুপ্লিকেট মার্কস রোধে ইউনিক কম্পাউন্ড ইনডেক্স নিশ্চিত করা
  cols.marksCollection
    .createIndex(
      { studentId: 1, year: 1, subject: 1 },
      { unique: true, name: "unique_student_year_subject" },
    )
    .catch((idxErr) => {
      console.warn(
        "Marks unique index warning:",
        idxErr?.message || idxErr,
      );
    });

  // শিক্ষক হাজিরা, ছুটি ও বাৎসরিক বন্ধের দিনের ইনডেক্স
  cols.offDaysCollection
    .createIndex({ dates: 1 }, { name: "idx_off_days_dates" })
    .catch(() => {});
  cols.offDaysCollection
    .createIndex({ year: 1, startDate: 1 }, { name: "idx_off_days_year_start" })
    .catch(() => {});
  cols.teacherLeavesCollection
    .createIndex(
      { teacherEmail: 1, dates: 1 },
      { name: "idx_teacher_leaves_email_dates" },
    )
    .catch(() => {});
  cols.teacherAttendanceCollection
    .createIndex(
      { teacherEmail: 1, date: 1 },
      { name: "idx_teacher_attendance_email_date" },
    )
    .catch(() => {});

  // শিক্ষক ছুটির আবেদন (leave_applications) ইউনিক ও সার্চ ইনডেক্স
  cols.leaveApplicationsCollection
    .createIndex(
      { application_no: 1 },
      { unique: true, sparse: true, name: "unique_leave_application_no" },
    )
    .catch((idxErr) => {
      console.warn(
        "Leave application_no unique index warning:",
        idxErr?.message || idxErr,
      );
    });
  cols.leaveApplicationsCollection
    .createIndex(
      { teacherEmail: 1, year: 1, status: 1 },
      { name: "idx_leave_apps_teacher_year_status" },
    )
    .catch(() => {});
  cols.leaveApplicationsCollection
    .createIndex(
      { status: 1, createdAt: -1 },
      { name: "idx_leave_apps_status_created" },
    )
    .catch(() => {});

  // অগ্রিম ভাউচার ইউনিক ইনডেক্স (ADB-ddmmyy001)
  cols.financeAdvancesCollection
    .createIndex(
      { advanceNo: 1 },
      { unique: true, name: "unique_advance_no" },
    )
    .catch((idxErr) => {
      console.warn(
        "Finance advance unique index warning:",
        idxErr?.message || idxErr,
      );
    });

  // বকেয়া ভাউচার ইনডেক্স (DUE-YYMMDD-StudentId)
  cols.financeDueVouchersCollection
    .createIndex(
      { voucherNo: 1 },
      { unique: true, name: "unique_due_voucher_no" },
    )
    .catch((idxErr) => {
      console.warn(
        "Finance due voucher unique index warning:",
        idxErr?.message || idxErr,
      );
    });
  cols.financeDueVouchersCollection
    .createIndex(
      { studentId: 1, status: 1, createdAt: -1 },
      { name: "idx_due_vouchers_student_status" },
    )
    .catch(() => {});

  // স্টুডেন্ট আইডি দিয়ে লগইন ও পোর্টাল ইউজার লিংকিং ইনডেক্স
  cols.usersCollection
    .createIndex(
      { studentId: 1 },
      { sparse: true, name: "idx_users_student_id" },
    )
    .catch(() => {});

  // শ্রেণি শিক্ষক অ্যাসাইনমেন্ট ও টার্গেটেড নোটিশ ইনডেক্স
  cols.classTeacherAssignmentsCollection
    .createIndex(
      { teacherEmail: 1, isActive: 1 },
      { name: "idx_class_teachers_email_active" },
    )
    .catch(() => {});
  cols.classTeacherAssignmentsCollection
    .createIndex(
      { className: 1, division: 1, isActive: 1 },
      { name: "idx_class_teachers_class_div" },
    )
    .catch(() => {});
  cols.noticesCollection
    .createIndex(
      { audienceType: 1, isActive: 1, createdAt: -1 },
      { name: "idx_notices_audience_active" },
    )
    .catch(() => {});
  cols.noticesCollection
    .createIndex(
      { targetClass: 1, isActive: 1 },
      { sparse: true, name: "idx_notices_target_class" },
    )
    .catch(() => {});
  cols.noticesCollection
    .createIndex(
      { targetStudentId: 1, isActive: 1 },
      { sparse: true, name: "idx_notices_target_student" },
    )
    .catch(() => {});

  // সুপার অ্যাডমিন গ্লোবাল CRUD অডিট লগ ইনডেক্স
  cols.auditLogsCollection
    .createIndex({ timestamp: -1 }, { name: "idx_audit_logs_timestamp" })
    .catch(() => {});
  cols.auditLogsCollection
    .createIndex(
      { "actor.role": 1, timestamp: -1 },
      { name: "idx_audit_logs_actor_role" },
    )
    .catch(() => {});
  cols.auditLogsCollection
    .createIndex(
      { action: 1, timestamp: -1 },
      { name: "idx_audit_logs_action" },
    )
    .catch(() => {});
  cols.auditLogsCollection
    .createIndex(
      { module: 1, timestamp: -1 },
      { name: "idx_audit_logs_module" },
    )
    .catch(() => {});

  // Certificate auto-code unique index & student+session+type lookup index
  cols.certificatesCollection
    .createIndex(
      { certificateCode: 1 },
      { unique: true, sparse: true, name: "unique_certificate_code" },
    )
    .catch(() => {});
  cols.certificatesCollection
    .createIndex(
      { studentId: 1, sessionYear: 1, certType: 1 },
      { name: "idx_certificates_student_session_type" },
    )
    .catch(() => {});
}

async function connectDB() {
  if (database && client && !client.s?.hasBeenClosed) {
    return { client, database, collections };
  }

  if (!connectPromise) {
    connectPromise = (async () => {
      const mongoClient = getMongoClient();
      await mongoClient.connect();
      console.log("MongoDB-র সাথে সফলভাবে কানেক্টেড হয়েছে! 🚀");

      database = mongoClient.db(institutionConfig.dbName);
      collections = buildCollections(database);

      // Run index creation once per cold start (non-blocking)
      ensureIndexesOnce(collections);

      return { client: mongoClient, database, collections };
    })().catch((err) => {
      connectPromise = null;
      database = null;
      throw err;
    });
  }

  return connectPromise;
}

const getClient = () => client;
const getDatabase = () => database;
const getCollections = () => collections;

module.exports = {
  get client() {
    return client;
  },
  getClient,
  connectDB,
  getDatabase,
  getCollections,
};
