require("dotenv").config();

const express = require("express");
const cors = require("cors");

// 1. Config & Utilities
const { corsOptions, handlePreflight } = require("./config/corsOptions");
const { connectDB } = require("./config/db");
const institutionConfig = require("./config/institutionConfig");
const { createAuthHelpers } = require("./utils/authHelpers");
const { createAuditMiddleware } = require("./middleware/auditMiddleware");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

// 2. Modular Feature Routers
const studentRoutes = require("./routes/studentRoutes");
const admissionRoutes = require("./routes/admissionRoutes");
const admitCardRoutes = require("./routes/admitCardRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const examRoutes = require("./routes/examRoutes");
const galleryRoutes = require("./routes/galleryRoutes");
const financeRoutes = require("./routes/financeRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const staffRoutes = require("./routes/staffRoutes");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const routineRoutes = require("./routes/routineRoutes");
const syllabusRoutes = require("./routes/syllabusRoutes");
const resultRoutes = require("./routes/resultRoutes");
const parentFeedbackRoutes = require("./routes/parentFeedbackRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const assistantRoutes = require("./routes/assistantRoutes");
const portalRoutes = require("./routes/portalRoutes");
const classTeacherRoutes = require("./routes/classTeacherRoutes");
const auditLogRoutes = require("./routes/auditLogRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const verifyRoutes = require("./routes/verifyRoutes");
const certificateRoutes = require("./routes/certificateRoutes");
const leaveApplicationRoutes = require("./routes/leaveApplicationRoutes");

// 3. Domain Modules
const administrationRoutes = require("./routes/administrationRoutes");
const noticeRoutes = require("./routes/noticeRoutes");
const smartClassroomRoutes = require("./routes/smartClassroomRoutes");
const parentRoutes = require("./routes/parentRoutes");

const app = express();
const port = process.env.PORT || 8000;

// Global Middleware Configurations
app.use(handlePreflight);
app.use(cors(corsOptions));
app.use(express.json());

// মূল রুট (হেলথ চেক)
app.get("/", (req, res) => {
  res.send(`${institutionConfig.name.fullEn} Server is Running!`);
});

let mountedRouter = null;
let initPromise = null;

async function initializeApp() {
  if (mountedRouter) return mountedRouter;

  if (!initPromise) {
    initPromise = (async () => {
      const { database, collections } = await connectDB();
      const authHelpers = createAuthHelpers(collections);

      const router = express.Router();

      // গ্লোবাল CRUD অডিট লগ মিডলওয়্যার (সকল CREATE / UPDATE / DELETE অপারেশন অটো-রেকর্ড করে)
      router.use(createAuditMiddleware(database, collections, authHelpers));

      // Mount Modular Domain Feature Routers
      router.use(studentRoutes(collections, authHelpers, database));
      router.use(admissionRoutes(collections, authHelpers, database));
      router.use(admitCardRoutes(collections, authHelpers, database));
      router.use(attendanceRoutes(collections, authHelpers, database));
      router.use(examRoutes(collections, authHelpers, database));
      router.use(galleryRoutes(collections, authHelpers, database));
      router.use(financeRoutes(collections, authHelpers, database));
      router.use(teacherRoutes(collections, authHelpers, database));
      router.use(staffRoutes(collections, authHelpers, database));
      router.use(userRoutes(collections, authHelpers, database));
      router.use(authRoutes(collections, authHelpers, database));
      router.use(routineRoutes(collections, authHelpers, database));
      router.use(syllabusRoutes(collections, authHelpers, database));
      router.use(resultRoutes(collections, authHelpers, database));
      router.use(parentFeedbackRoutes(collections, authHelpers, database));
      router.use(adminDashboardRoutes(collections, authHelpers, database));
      router.use(assistantRoutes(collections, authHelpers, database));
      router.use(portalRoutes(collections, authHelpers, database));
      router.use(classTeacherRoutes(collections, authHelpers, database));
      router.use(auditLogRoutes(collections, authHelpers, database));
      router.use(uploadRoutes(collections, authHelpers, database));
      router.use(verifyRoutes(collections, authHelpers, database));
      router.use(certificateRoutes(collections, authHelpers, database));
      router.use(leaveApplicationRoutes(collections, authHelpers, database));

      // Mount Existing Domain Modules
      administrationRoutes(router, database);
      noticeRoutes(router, database, authHelpers);
      smartClassroomRoutes(router, database);
      parentRoutes(router, database);

      mountedRouter = router;
      return mountedRouter;
    })().catch((error) => {
      initPromise = null;
      console.error("MongoDB কানেকশন / রাউটার ইনিশিয়ালাইজেশন ত্রুটি:", error);
      throw error;
    });
  }

  return initPromise;
}

// Serverless cold-start safe middleware: ensures DB & routers are initialized once before routing
async function ensureInitialized(req, res, next) {
  try {
    const router = await initializeApp();
    return router(req, res, next);
  } catch (error) {
    return next(error);
  }
}

app.use(ensureInitialized);

// গ্লোবাল এরর হ্যান্ডলার (CORS ত্রুটি সহ) ও 404 Fallback
app.use(notFoundHandler);
app.use(errorHandler);

// লোকাল সার্ভার চালুকরণ (Vercel Serverless পরিবেশে app.listen চালানো হবে না)
if (!process.env.VERCEL && require.main === module) {
  initializeApp()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server is running on port: ${port}`);
      });
    })
    .catch((error) => {
      console.error("MongoDB কানেকশন ত্রুটি:", error);
    });
}

module.exports = app;
