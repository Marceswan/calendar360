const getHoursWorked = (fromDateTime, toDateTime) => {
  // 100% = 8h = 8*60*60*1000ms = 28800000ms
  const msWorked = toDateTime.getTime() - fromDateTime.getTime();
  const msHour = 3600000;
  // const hoursWorked = Math.round(msWorked / msHour);
  const hoursWorked = msWorked / msHour;
  return hoursWorked;
};

const getHeight = (fromDateTime, toDateTime) => {
  // if(configuration.period === 'month') {
  //     return 1.3;
  // }
  const hoursWorked = getHoursWorked(fromDateTime, toDateTime);
  // Height scale factor: maps 8 working hours to available pixel space
  const HOUR_SCALE_FACTOR = 32;
  const workload = (hoursWorked / 8) * HOUR_SCALE_FACTOR;
  return workload;
};

// const getTimeStamp = (someDateTime) => {
//     return (someDateTime.getHours()>9?someDateTime.getHours():'0'+someDateTime.getHours())
//             + ':' + (someDateTime.getMinutes()>9?someDateTime.getMinutes():'0'+someDateTime.getMinutes());
// }

const getContrastColor = (hexColor) => {
  if (!hexColor) return "#000000";
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  // sRGB to linear
  const toLinear = (c) => {
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.179 ? "#000000" : "#FFFFFF";
};

export { getHeight, getContrastColor };
