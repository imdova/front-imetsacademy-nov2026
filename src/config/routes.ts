/** Typed route constants — the single source of internal hrefs. */
export const routes = {
  home: "/",
  courses: "/courses",
  course: (slug: string) => `/courses/${slug}`,
  learningPaths: "/learning-paths",
  forBusinesses: "/for-businesses",
  faculty: "/faculty",
  about: "/about",
  contact: "/contact",
  signIn: "/sign-in",
  register: "/register",

  // Admin dashboard
  admin: {
    dashboard: "/admin",
    courses: "/admin/courses",
    newCourse: "/admin/courses/new",
    courseDetail: (slug: string) => `/admin/courses/${slug}`,
    editCourse: (slug: string) => `/admin/courses/${slug}/edit`,
    courseCurriculum: (slug: string) => `/admin/courses/${slug}/curriculum`,
    newQuiz: "/admin/courses/quizzes/new",
    assignments: "/admin/courses/assignments",
    categories: "/admin/courses/categories",
    newCategory: "/admin/courses/categories/new",
    newSubcategory: "/admin/courses/categories/subcategory",
    editCategory: (id: string) => `/admin/courses/categories/${id}/edit`,
    programs: "/admin/programs",
    learners: "/admin/learners",
    instructors: "/admin/instructors",
    enrollments: "/admin/enrollments",
    payments: "/admin/payments",
    reports: "/admin/reports",
    settings: "/admin/settings",
    crm: {
      overview: "/admin/crm",
      leads: "/admin/crm/leads",
      leadDetail: (id: string) => `/admin/crm/leads/${id}`,
      pipeline: "/admin/crm/pipeline",
      deals: "/admin/crm/deals",
      enrollments: "/admin/crm/enrollments",
      payments: "/admin/crm/payments",
    },
  },

  // Student portal
  student: {
    dashboard: "/learn",
    profile: "/learn/profile",
    courses: "/learn/courses",
    certificates: "/learn/certificates",
    payments: "/learn/payments",
    saved: "/learn/saved",
    notifications: "/learn/notifications",
    settings: "/learn/settings",
    help: "/learn/help",
  },

  // Instructor portal
  instructor: {
    home: "/instructor",
    profile: "/instructor/profile",
    courses: "/instructor/courses",
    courseCurriculum: (slug: string) => `/instructor/courses/${slug}/curriculum`,
    quizzes: "/instructor/quizzes",
    newQuiz: "/instructor/quizzes/new",
    assignments: "/instructor/assignments",
    students: "/instructor/students",
    earnings: "/instructor/earnings",
    reports: "/instructor/reports",
    messages: "/instructor/messages",
    notifications: "/instructor/notifications",
    settings: "/instructor/settings",
  },

  // Course player (learning experience)
  player: {
    lesson: (slug: string) => `/player/${slug}`,
    quiz: (slug: string) => `/player/${slug}/quiz`,
  },

  // Standalone quiz-taking experience
  quiz: {
    take: (slug: string) => `/quiz/${slug}`,
    results: (slug: string) => `/quiz/${slug}/results`,
  },
} as const;
