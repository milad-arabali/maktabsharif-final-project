import moment from 'jalali-moment';

/**
 * تاریخ شمسی با فرمت مشخص رو به تاریخ میلادی (Date object) در منطقه UTC تبدیل می‌کنه.
 * @param {string} jalaliDateString - تاریخ شمسی (مثال: "1405-01-14T15:30:00.000Z")
 * @returns {Date | null} تاریخ میلادی به صورت شیء Date در منطقه UTC یا null اگه ورودی نامعتبر بود.
 */
/**
 * تاریخ شمسی با فرمت YYYY-MM-DD رو به شیء Date میلادی تبدیل می‌کنه.
 * @param {string} jalaliDateString - تاریخ شمسی (مثال: "1405-01-14")
 * @returns {Date | null} شیء Date میلادی یا null اگه ورودی نامعتبر بود.
 */
export const convertJalaliDateStringToDateObject = (jalaliDateString: string): Date | null => {
    if (!jalaliDateString) {
        console.error("Input jalaliDateString is empty or null.");
        return null;
    }

    try {
        const formatString = 'jYYYY-jMM-jDD';
        const momentJalali = moment(jalaliDateString, formatString, true); // true برای strict parsing
        if (!momentJalali.isValid()) {
            console.error("Invalid Jalali date string provided or format mismatch:", jalaliDateString);
            return null;
        }
        const javascriptDate = momentJalali.toDate();
        return javascriptDate;

    } catch (error) {
        console.error("Error converting Jalali date string to Date object:", error);
        return null;
    }
};


/**
 * تاریخ فعلی میلادی رو به تاریخ شمسی با فرمت YYYY-MM-DD تبدیل می‌کنه.
 * @returns {string} تاریخ شمسی با فرمت "YYYY-MM-DD" یا رشته خالی اگه خطا بود.
 */
export const getCurrentJalaliDateString = (): string => {
    try {

        const now = new Date();
        const momentJalali = moment(now);
        const formattedJalali = momentJalali.format('jYYYY-jMM-jDD');

        return formattedJalali;

    } catch (error) {
        console.error("Error getting current Jalali date:", error);
        return "";
    }
};
