import { DEVICE_ID_KEY } from "@app/constants/keys";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import type { AnyObject } from "@app/types";
export function IsNullOrEmpty(value: any) {
  if (value === null || value === undefined || value == "") return true;
  return false;
}
export function IsValidArray(arr: Array<any>) {
  return Boolean(arr && arr.length > 0);
}

export function percentToVH(percent: number) {
  if (!percent) return 0;
  const h = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
  return (percent * h) / 100;
}

export const Includes = (key: string, substringsArray: Array<string> = []): boolean =>
  !IsNullOrEmpty(key) &&
  IsValidArray(substringsArray) &&
  substringsArray
    .slice()
    .filter((x) => x)
    .map((x) => x.toLowerCase())
    .some((substring) => substring.toLowerCase().includes(key.toLowerCase()));

export const Equals = (key: string, substringsArray: Array<string> = []): boolean =>
  !IsNullOrEmpty(key) &&
  IsValidArray(substringsArray) &&
  substringsArray
    .slice()
    .filter((x) => x)
    .map((x) => x.toLowerCase())
    .some((substring) => substring === key?.toLowerCase());

export const compact = (array: any) => {
  if (!IsValidArray(array)) return [];
  return array.filter((x: any) => !IsNullOrEmpty(x));
};

export function isFloat(n: any) {
  return parseNumber(n) % 1 !== 0;
}

export function isValidNumber(n: any) {
  return n !== null && !isNaN(n);
}
export function isNonZero(n: any) {
  return !isNaN(n) && Number(n) > 0 ? Number(n) : n;
}
export function checkZero(n: any) {
  return !isNaN(n) && Number(n) > 0 ? true : false;
}
export function parseNumber(n: any) {
  return isValidNumber(n) ? Number(n) : 0;
}

export const toPrice = (num: any) => {
  return isValidNumber(num)
    ? Number(num)
        ?.toFixed(2)
        ?.replace(/\d(?=(\d{3})+\.)/g, "$&,")
        ?.replace(/[.,]00$/, "")
    : 0;
};
export const uniqueArray = (array: any) => {
  return IsValidArray(array)
    ? array.filter((value: any, index: number, arr: any[]) => arr.indexOf(value) === index)
    : [];
};

export function customNumberFixed(value: any, fixed = 1) {
  return !value ? 0 : isFloat(value) ? Number(value).toFixed(fixed) : value;
}

export const getAnyImage = (data: Array<any> = []) =>
  IsValidArray(data) && data[0] && data[0].url ? data[0].url : "";

export const getDeviceID = () => {
  let device_id = localStorage.getItem(DEVICE_ID_KEY);
  if (!device_id) {
    device_id = uuidv4();
    localStorage.setItem(DEVICE_ID_KEY, device_id);
  }
  return device_id;
};
export const generateUniqueID = () => uuidv4();

export function IsInputNumber(e: any) {
  if (!/[0-9]/.test(String.fromCharCode(e.which))) {
    e.preventDefault();
  }
}
export const appDateFormat = (date: string | Date) =>
  !IsNullOrEmpty(date) ? moment(date).format("MMM DD, YYYY") : "";

export const appTimeFormat = (date: string | Date) =>
  !IsNullOrEmpty(date) ? moment(date).format("hh:mm A") : "";

export const appDateTimeFormat = (date: string | Date, fill = " ") =>
  !IsNullOrEmpty(date) ? appDateFormat(date) + fill + appTimeFormat(date) : "";

export const formatPlural = (c: number, str: string) => {
  return str + (c > 1 ? "s" : "");
};

export const toLabelPlural = (c: number, str: string) => {
  return !IsNullOrEmpty(c) && !isNaN(c) ? c + " " + formatPlural(c, str) : "";
};

export const addressFormatter = (add: AnyObject) => {
  if (!add) return "";
  let returnData = "";
  if (add.line_1) {
    returnData += add.line_1 + ", ";
  }
  if (add.line_2) {
    returnData += add.line_2 + ", ";
  }
  if (add.region) {
    returnData += add.region + ", ";
  }
  if (add.town_city) {
    returnData += add.town_city;
  }
  if (add.postcode) {
    returnData += " - " + add.postcode;
  }
  return returnData;
};

export const equalArray = (array1: any[], array2: any[]) => {
  if (array1 === array2) {
    return true;
  }
  const { length } = array1;
  if (length !== array2.length) {
    return false;
  }
  for (let index = 0; index < length; index++) {
    if (array1[index] !== array2[index]) {
      return false;
    }
  }
  return true;
};

export const validateEmail = (email: string): boolean => {
  return !IsNullOrEmpty(email) &&
    String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      )
    ? true
    : false;
};

export function formatBytes(bytes: any, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export const isImage = (file: any) =>
  file && file.name.toLowerCase().match(/\.(jpg|jfif|jpeg|png|gif|avif|webp)$/);

export const parseApolloError = (response: any = {}) => {
  if (response.data) {
    return response.data;
  } else if (response.message) {
    let error: any = "";
    let log: any = "";
    try {
      error = JSON.parse(response.message);
      log = JSON.parse(error.message);
    } catch (e) {
      console.log("Response Parsing Error", e);
    }
    return log && log.message
      ? log.message.toString()
      : error?.message
        ? error.message.toString()
        : error
          ? error.toString()
          : response.message.toString();
  } else if (response.networkError) {
    return response.networkError.toString();
  } else if (response.graphQLErrors && response.graphQLErrors.length > 0) {
    return response.graphQLErrors[0].message.toString();
  } else if (response) {
    return response.toString();
  } else {
    return "";
  }
};

export const sortArray = (arr: any[] = [], New = true): any[] =>
  arr
    .slice()
    .sort(
      (a, b) =>
        moment((New ? b : a).updated_at || (New ? b : a).created_at).valueOf() -
        moment((New ? a : b).updated_at || (New ? a : b).created_at).valueOf(),
    );

export const sortArrayCreated = (arr: any[] = [], New = true): any[] =>
  arr
    .slice()
    .sort(
      (a, b) =>
        moment((New ? b : a).created_at).valueOf() - moment((New ? a : b).created_at).valueOf(),
    );

export const scrollTop = () => {
  const pageScroll = document.getElementById("page-scroller");
  if (pageScroll) {
    pageScroll.scrollTo({ top: 0, behavior: "smooth" });
    pageScroll.scrollTop = 0;
  }
};

export const checkCurrentWithDynamicDays = (startDate: string, days: number): boolean => {
  const endDate = moment(startDate).add(days, "days");
  return moment().isSameOrAfter(moment(startDate)) && moment().isSameOrBefore(endDate);
};

export const getArrayAdjacentItem = (
  array: string[],
  current: string,
  direction: "next" | "prev",
): string | null => {
  const index = array.indexOf(current);
  if (index === -1) return null;
  if (direction === "next") return array[index + 1] || null;
  else return array[index - 1] || null;
};

export function getAgeInYears(dob: Date): number {
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();

  const hasHadBirthday =
    now.getMonth() > dob.getMonth() ||
    (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate());

  if (!hasHadBirthday) {
    age -= 1;
  }

  return age < 0 ? 0 : age;
}

export function checkAndParseJSON<T = any>(input: string | object): T | null {
  try {
    // already an object
    if (typeof input === "object" && input !== null) {
      return input as T;
    }

    // not a string → can't parse
    if (typeof input !== "string") {
      return null;
    }

    const trimmed = input.trim();
    if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) {
      return null; // not valid JSON structure
    }

    return JSON.parse(trimmed) as T;
  } catch (error) {
    console.error("Invalid JSON:", error);
    return null;
  }
}

export function getFormatUserFirstLast(user: AnyObject): string {
  return user?.last_name || user?.first_name
    ? (user?.first_name || "") + (user?.last_name ? " " + user?.last_name : "")
    : "";
}
export function getFormatUserName(user: AnyObject): string {
  return user?.name || getFormatUserFirstLast(user);
}

export const createOption = (label: string, value: string = "", extras = {}) => ({
  ...extras,
  label,
  value: value || label,
});

export const getProjectSlug = () => {
  return import.meta.env.VITE_PROJECT_SLUG || "default";
};
export const getInterfaceName = () => {
  return import.meta.env.VITE_INTERFACE_NAME || "default";
};

export const getProjectSiteType = () => {
  return import.meta.env.VITE_SITE_TYPE || "default";
};
