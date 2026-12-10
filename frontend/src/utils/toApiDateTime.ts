import moment from "jalali-moment";

export const toApiDateTime = (jalaliDate: string): string => {
    const gregorianDate = moment(jalaliDate, "jYYYY-jMM-jDD").format("YYYY-MM-DD");
    const currentTime = new Date();

    const hours = String(currentTime.getHours()).padStart(2, "0");
    const minutes = String(currentTime.getMinutes()).padStart(2, "0");
    const seconds = String(currentTime.getSeconds()).padStart(2, "0");

    return `${gregorianDate}T${hours}:${minutes}:${seconds}`;
};
