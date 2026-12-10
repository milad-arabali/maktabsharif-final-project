// Import Dependencies
import { useState } from "react";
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

// Local Imports
import { Page } from "@/components/shared/Page";
import { Card, Avatar, Button } from "@/components/ui";

// ----------------------------------------------------------------------

const chartData = {
  series: [
    {
      name: "شرکت‌کنندگان",
      data: [35, 60, 45, 80, 65, 95, 75, 110, 85, 120, 90, 130],
    },
    {
      name: "قبول‌شدگان",
      data: [28, 48, 38, 70, 52, 82, 65, 96, 74, 105, 80, 118],
    },
  ],
  categories: [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
  ],
};

const chartConfig: ApexOptions = {
  colors: ["#4C4EE7", "#10B981"],
  chart: {
    fontFamily: "inherit",
    toolbar: {
      show: false,
    },
  },
  dataLabels: {
    enabled: false,
  },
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
    categories: chartData.categories,
    axisBorder: {
      show: false,
    },
    axisTicks: {
      show: false,
    },
  },
  grid: {
    strokeDashArray: 3,
  },
};

export default function Overview() {
  return (
    <Page title="داشبورد مدیریت آزمون">
      <div className="transition-content overflow-hidden px-(--margin-x) pb-8 pt-5">
        {/* Top welcome card */}
        <div className="rounded-2xl bg-gradient-to-l from-primary-600 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-bold sm:text-2xl">
                سامانه مدیریت برگزاری آنلاین آزمون
              </h1>
              <p className="mt-2 text-sm text-indigo-100 sm:text-base">
                پروژه مکتب ۱۳۳ — مدیریت دوره‌ها، تعریف آزمون، بانک سوالات و تصحیح نمرات
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/admin/courses"
                className="rounded-xl bg-white/20 px-4 py-2 text-xs font-medium backdrop-blur-md hover:bg-white/30"
              >
                دوره‌ها
              </a>
              <a
                href="/teacher/exams"
                className="rounded-xl bg-white px-4 py-2 text-xs font-medium text-primary-700 shadow-sm hover:bg-white/90"
              >
                آزمون‌ها
              </a>
            </div>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <Card className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-gray-500 dark:text-dark-300">کل دوره‌های فعال</p>
              <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-dark-50">
                ۱۲ دوره
              </p>
              <p className="mt-2 text-xs text-emerald-600 flex items-center gap-1 font-medium">
                <CheckCircleIcon className="size-4" />
                <span>در حال برگزاری</span>
              </p>
            </div>
            <Avatar
              size={12}
              classNames={{ display: "rounded-xl" }}
              initialVariant="soft"
              initialColor="primary"
            >
              <BookOpenIcon className="size-6 text-primary-600" />
            </Avatar>
          </Card>

          <Card className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-gray-500 dark:text-dark-300">تعداد دانشجویان</p>
              <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-dark-50">
                ۱۵۶ نفر
              </p>
              <p className="mt-2 text-xs text-primary-600 flex items-center gap-1 font-medium">
                <span>تایید شده و فعال</span>
              </p>
            </div>
            <Avatar
              size={12}
              classNames={{ display: "rounded-xl" }}
              initialVariant="soft"
              initialColor="info"
            >
              <UserGroupIcon className="size-6 text-blue-600" />
            </Avatar>
          </Card>

          <Card className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-gray-500 dark:text-dark-300">آزمون‌های برگزار شده</p>
              <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-dark-50">
                ۳۸ آزمون
              </p>
              <p className="mt-2 text-xs text-purple-600 flex items-center gap-1 font-medium">
                <DocumentCheckIcon className="size-4" />
                <span>تستی و تشریحی</span>
              </p>
            </div>
            <Avatar
              size={12}
              classNames={{ display: "rounded-xl" }}
              initialVariant="soft"
              initialColor="secondary"
            >
              <AcademicCapIcon className="size-6 text-purple-600" />
            </Avatar>
          </Card>

          <Card className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-gray-500 dark:text-dark-300">بانک سوالات طراحی‌شده</p>
              <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-dark-50">
                ۲۴۰ سوال
              </p>
              <p className="mt-2 text-xs text-amber-600 flex items-center gap-1 font-medium">
                <ClockIcon className="size-4" />
                <span>قابل بازاستفاده در دوره‌ها</span>
              </p>
            </div>
            <Avatar
              size={12}
              classNames={{ display: "rounded-xl" }}
              initialVariant="soft"
              initialColor="warning"
            >
              <CheckCircleIcon className="size-6 text-amber-600" />
            </Avatar>
          </Card>
        </div>

        {/* Charts & Active Exams Section */}
        <div className="mt-6 grid grid-cols-12 gap-4 lg:gap-6">
          {/* Main Chart */}
          <Card className="col-span-12 p-5 lg:col-span-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4 dark:border-dark-border">
              <div>
                <h3 className="text-base font-bold text-gray-800 dark:text-dark-50">
                  آمار شرکت و قبولی دانشجویان در آزمون‌ها
                </h3>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-dark-300">
                  مقایسه تعداد شرکت‌کنندگان با قبول‌شدگان در ماه‌های سال
                </p>
              </div>
            </div>
            <div className="mt-4">
              <Chart
                type="bar"
                height={280}
                options={chartConfig}
                series={chartData.series}
              />
            </div>
          </Card>

          {/* Quick List Card */}
          <Card className="col-span-12 p-5 lg:col-span-4 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-800 dark:text-dark-50">
                آزمون‌های پیش رو
              </h3>
              <p className="mt-0.5 text-xs text-gray-500 dark:text-dark-300">
                آزمون‌های تعیین زمان شده برای این هفته
              </p>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3.5 dark:border-dark-border dark:bg-dark-sidebar/40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-900 dark:text-dark-100">
                      برنامه‌نویسی پیشرفته جاوا
                    </span>
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                      میان‌ترم
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">مدت زمان: ۴۵ دقیقه | ۱۰ سوال</p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3.5 dark:border-dark-border dark:bg-dark-sidebar/40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-900 dark:text-dark-100">
                      پایگاه داده‌ها
                    </span>
                    <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                      کوییز ۲
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">مدت زمان: ۲۰ دقیقه | ۵ سوال</p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3.5 dark:border-dark-border dark:bg-dark-sidebar/40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-900 dark:text-dark-100">
                      ساختمان داده‌ها
                    </span>
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                      پایان‌ترم
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">مدت زمان: ۶۰ دقیقه | ۱۵ سوال</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 dark:border-dark-border">
              <a
                href="/student/courses"
                className="block text-center rounded-lg bg-primary-50 py-2 text-xs font-medium text-primary-600 hover:bg-primary-100 dark:bg-primary-950/40 dark:text-primary-300"
              >
                مشاهده همه آزمون‌ها و ورود به آزمون →
              </a>
            </div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
