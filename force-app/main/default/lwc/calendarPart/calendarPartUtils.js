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

export { getHeight };
