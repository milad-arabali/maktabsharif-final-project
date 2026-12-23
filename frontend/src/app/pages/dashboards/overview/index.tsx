import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import {
  AcademicCapIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentCheckIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { Avatar, Card, Spinner } from "@/components/ui";
import { useAuthContext } from "@/app/contexts/auth/context";
import { DashboardOverview, dashboardService } from "@/services/dashboard.service";

export default function Overview() {
  const { t } = useTranslation();
  const { user } = useAuthContext();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOverview = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await dashboardService.getOverview();
        setData(res);
      } catch (err: any) {
        setError(err?.response?.data?.message || "خطا در دریافت اطلاعات داشبورد");
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  const role = data?.role || user?.role || "STUDENT";

  const chartOptions: ApexOptions = {
    colors: ["#4C4EE7", "#10B981"],
    chart: {
      fontFamily: "inherit",
      toolbar: { show: false },
    },
    dataLabels: { enabled: false },
    plotOptions: {
      bar: {
        borderRadius: 4,
        columnWidth: "45%",
      },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    xaxis: {
      categories: data?.chartCategories || [],
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    grid: { strokeDashArray: 3 },
  };

  const chartSeries = [
    {
      name: role === "STUDENT" ? "شرکت‌کرده" : "شرکت‌کنندگان",
      data: data?.chartParticipants || [],
    },
    {
      name: "تصحیح‌شده",
      data: data?.chartGraded || [],
    },
  ];

  return (
    <Page title={t("dashboard.title")}>
      <div className="transition-content overflow-hidden px-(--margin-x) pb-8 pt-5">
        <div className="rounded-2xl bg-gradient-to-l from-primary-600 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-bold sm:text-2xl">
                {t("common.appName")}
              </h1>
              <p className="mt-2 text-sm text-indigo-100 sm:text-base">
                {t("dashboard.welcome")} {user ? `${user.firstName} ${user.lastName}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {role === "ADMIN" && (
                <>
                  <Link
                    to="/admin/users"
                    className="rounded-xl bg-white/20 px-4 py-2 text-xs font-medium backdrop-blur-md hover:bg-white/30"
                  >
                    {t("nav.admin.users")}
                  </Link>
                  <Link
                    to="/admin/courses"
                    className="rounded-xl bg-white px-4 py-2 text-xs font-medium text-primary-700 shadow-sm hover:bg-white/90"
                  >
                    {t("admin.courses.title")}
                  </Link>
                </>
              )}
              {role === "TEACHER" && (
                <>
                  <Link
                    to="/teacher/courses"
                    className="rounded-xl bg-white/20 px-4 py-2 text-xs font-medium backdrop-blur-md hover:bg-white/30"
                  >
                    {t("nav.teacher.courses")}
                  </Link>
                  <Link
                    to="/teacher/exams"
                    className="rounded-xl bg-white px-4 py-2 text-xs font-medium text-primary-700 shadow-sm hover:bg-white/90"
                  >
                    {t("nav.teacher.exams")}
                  </Link>
                </>
              )}
              {role === "STUDENT" && (
                <Link
                  to="/student/courses"
                  className="rounded-xl bg-white px-4 py-2 text-xs font-medium text-primary-700 shadow-sm hover:bg-white/90"
                >
                  {t("nav.student.courses")}
                </Link>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-16 flex justify-center">
            <Spinner className="size-9 text-primary-600" />
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              <Card className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs text-gray-500 dark:text-dark-300">
                    {role === "ADMIN" ? t("dashboard.totalCourses") : t("dashboard.myCourses")}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-dark-50">
                    {data?.totalCourses ?? 0}
                  </p>
                  <p className="mt-2 text-xs text-emerald-600 flex items-center gap-1 font-medium">
                    <CheckCircleIcon className="size-4" />
                    <span>{t("common.status.APPROVED")}</span>
                  </p>
                </div>
                <Avatar size={12} initialColor="primary" classNames={{ display: "rounded-xl" }}>
                  <BookOpenIcon className="size-6" />
                </Avatar>
              </Card>

              <Card className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs text-gray-500 dark:text-dark-300">
                    {role === "ADMIN"
                      ? t("dashboard.totalExams")
                      : role === "TEACHER"
                      ? t("dashboard.myExams")
                      : t("dashboard.availableExams")}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-dark-50">
                    {data?.totalExams ?? 0}
                  </p>
                  <p className="mt-2 text-xs text-amber-600 flex items-center gap-1 font-medium">
                    <ClockIcon className="size-4" />
                    <span>{t("dashboard.chartSubtitle")}</span>
                  </p>
                </div>
                <Avatar size={12} initialColor="warning" classNames={{ display: "rounded-xl" }}>
                  <AcademicCapIcon className="size-6" />
                </Avatar>
              </Card>

              <Card className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs text-gray-500 dark:text-dark-300">
                    {role === "ADMIN"
                      ? t("dashboard.totalUsers")
                      : role === "TEACHER"
                      ? t("dashboard.teacherStudents")
                      : t("dashboard.studentParticipated")}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-dark-50">
                    {role === "STUDENT" ? data?.totalSubmissions ?? 0 : data?.totalUsers ?? 0}
                  </p>
                  <p className="mt-2 text-xs text-primary-600 flex items-center gap-1 font-medium">
                    <UserGroupIcon className="size-4" />
                    <span>
                      {role === "ADMIN"
                        ? `${data?.pendingUsers ?? 0} ${t("dashboard.pendingApprovals")}`
                        : t("dashboard.chartSubtitle")}
                    </span>
                  </p>
                </div>
                <Avatar size={12} initialColor="info" classNames={{ display: "rounded-xl" }}>
                  <UserGroupIcon className="size-6" />
                </Avatar>
              </Card>

              <Card className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs text-gray-500 dark:text-dark-300">
                    {role === "STUDENT" ? t("dashboard.studentGraded") : t("dashboard.totalSubmissions")}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-dark-50">
                    {role === "STUDENT"
                      ? data?.gradedSubmissions ?? 0
                      : data?.totalSubmissions ?? 0}
                  </p>
                  <p className="mt-2 text-xs text-emerald-600 flex items-center gap-1 font-medium">
                    <DocumentCheckIcon className="size-4" />
                    <span>{data?.gradedSubmissions ?? 0} {t("dashboard.gradedCount")}</span>
                  </p>
                </div>
                <Avatar size={12} initialColor="success" classNames={{ display: "rounded-xl" }}>
                  <DocumentCheckIcon className="size-6" />
                </Avatar>
              </Card>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="p-5 lg:col-span-8">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-gray-800 dark:text-dark-50">
                      {role === "ADMIN"
                        ? t("dashboard.chartTitleAdmin")
                        : role === "TEACHER"
                        ? t("dashboard.chartTitleTeacher")
                        : t("dashboard.chartTitleStudent")}
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-dark-300">
                      {t("dashboard.chartSubtitle")}
                    </p>
                  </div>
                </div>
                {data && data.chartCategories.length > 0 ? (
                  <div className="h-72 w-full">
                    <Chart
                      type="bar"
                      height="100%"
                      options={chartOptions}
                      series={chartSeries}
                    />
                  </div>
                ) : (
                  <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-gray-200 text-xs text-gray-400 dark:border-dark-border">
                    {t("dashboard.chartEmpty")}
                  </div>
                )}
              </Card>

              <Card className="p-5 lg:col-span-4 flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-bold text-gray-800 dark:text-dark-50 mb-1">
                    {role === "ADMIN"
                      ? t("dashboard.recentTitleAdmin")
                      : role === "TEACHER"
                      ? t("dashboard.recentTitleTeacher")
                      : t("dashboard.recentTitleStudent")}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-dark-300 mb-4">
                    {t("dashboard.chartSubtitle")}
                  </p>

                  {!data || data.recentExams.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-xs text-gray-400 dark:border-dark-border">
                      {t("dashboard.recentEmpty")}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {data.recentExams.map((ex) => (
                        <div
                          key={ex.id}
                          className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-dark-border dark:bg-dark-sidebar/40"
                        >
                          <div>
                            <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">
                              {ex.title}
                            </h4>
                            <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                              {ex.courseTitle} | {ex.durationMinutes} | {ex.questionCount}
                            </p>
                          </div>
                          {role === "STUDENT" && (
                            ex.attemptStatus === "SUBMITTED" || ex.attemptStatus === "TIMED_OUT" ? (
                              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                                {t("dashboard.completed")}
                              </span>
                            ) : (
                              <Link
                                to={`/student/exam/${ex.id}`}
                                className="rounded-lg bg-primary-50 px-2.5 py-1 text-[11px] font-semibold text-primary-600 hover:bg-primary-100 dark:bg-primary-950/40 dark:text-primary-300"
                              >
                                {ex.attemptStatus === "IN_PROGRESS" ? t("dashboard.resume") : t("dashboard.start")}
                              </Link>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  to={
                    role === "ADMIN"
                      ? "/admin/courses"
                      : role === "TEACHER"
                      ? "/teacher/exams"
                      : "/student/courses"
                  }
                  className="mt-5 block w-full rounded-xl bg-primary-50 py-2.5 text-center text-xs font-semibold text-primary-600 hover:bg-primary-100 dark:bg-primary-950/30 dark:text-primary-300"
                >
                  {t("dashboard.viewAll")} →
                </Link>
              </Card>
            </div>
          </>
        )}
      </div>
    </Page>
  );
}
