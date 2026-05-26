const NEW_YORK_TIME_ZONE = 'America/New_York';
const MARKET_OPEN_HOUR = 9;
const MARKET_OPEN_MINUTE = 30;
const MARKET_CLOSE_HOUR = 16;
const MARKET_CLOSE_MINUTE = 0;

export type RegularMarketSessionStatus =
  | 'regular_open'
  | 'pre_open'
  | 'after_close'
  | 'weekend';

export interface RegularMarketSession {
  closesAt: Date;
  isOpen: boolean;
  nextOpenAt: Date;
  opensAt: Date;
  status: RegularMarketSessionStatus;
}

interface NewYorkDateParts {
  day: number;
  hour: number;
  minute: number;
  month: number;
  weekday: number;
  year: number;
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
  minute: '2-digit',
  month: '2-digit',
  second: '2-digit',
  timeZone: NEW_YORK_TIME_ZONE,
  weekday: 'short',
  year: 'numeric',
});

const weekdayMap = new Map<string, number>([
  ['Sun', 0],
  ['Mon', 1],
  ['Tue', 2],
  ['Wed', 3],
  ['Thu', 4],
  ['Fri', 5],
  ['Sat', 6],
]);

function getNewYorkDateParts(date: Date): NewYorkDateParts {
  const parts = dateTimeFormatter.formatToParts(date);
  const values = new Map(parts.map((part) => [part.type, part.value]));
  const weekday = weekdayMap.get(values.get('weekday') ?? '');

  if (weekday === undefined) {
    throw new Error('Unable to resolve New York weekday.');
  }

  return {
    day: Number.parseInt(values.get('day') ?? '', 10),
    hour: Number.parseInt(values.get('hour') ?? '', 10),
    minute: Number.parseInt(values.get('minute') ?? '', 10),
    month: Number.parseInt(values.get('month') ?? '', 10),
    weekday,
    year: Number.parseInt(values.get('year') ?? '', 10),
  };
}

function getTimeZoneOffsetMilliseconds(date: Date) {
  const parts = getNewYorkDateParts(date);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    0,
  );

  return asUtc - date.getTime();
}

function getUtcDateForNewYorkTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
) {
  const approximateUtc = new Date(Date.UTC(year, month - 1, day, hour, minute));
  const offset = getTimeZoneOffsetMilliseconds(approximateUtc);

  return new Date(approximateUtc.getTime() - offset);
}

function addDays(
  parts: Pick<NewYorkDateParts, 'year' | 'month' | 'day'>,
  days: number,
) {
  const shifted = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day + days),
  );

  return {
    day: shifted.getUTCDate(),
    month: shifted.getUTCMonth() + 1,
    year: shifted.getUTCFullYear(),
  };
}

function getNextTradingDay(parts: NewYorkDateParts) {
  for (let index = 1; index <= 7; index += 1) {
    const next = addDays(parts, index);
    const candidate = getUtcDateForNewYorkTime(
      next.year,
      next.month,
      next.day,
      MARKET_OPEN_HOUR,
      MARKET_OPEN_MINUTE,
    );
    const candidateParts = getNewYorkDateParts(candidate);

    if (candidateParts.weekday >= 1 && candidateParts.weekday <= 5) {
      return next;
    }
  }

  throw new Error('Unable to resolve the next regular trading day.');
}

export function getRegularMarketSession(date: Date): RegularMarketSession {
  const parts = getNewYorkDateParts(date);
  const opensAt = getUtcDateForNewYorkTime(
    parts.year,
    parts.month,
    parts.day,
    MARKET_OPEN_HOUR,
    MARKET_OPEN_MINUTE,
  );
  const closesAt = getUtcDateForNewYorkTime(
    parts.year,
    parts.month,
    parts.day,
    MARKET_CLOSE_HOUR,
    MARKET_CLOSE_MINUTE,
  );

  if (parts.weekday === 0 || parts.weekday === 6) {
    const nextTradingDay = getNextTradingDay(parts);

    return {
      closesAt,
      isOpen: false,
      nextOpenAt: getUtcDateForNewYorkTime(
        nextTradingDay.year,
        nextTradingDay.month,
        nextTradingDay.day,
        MARKET_OPEN_HOUR,
        MARKET_OPEN_MINUTE,
      ),
      opensAt,
      status: 'weekend',
    };
  }

  const marketMinutes = parts.hour * 60 + parts.minute;
  const opensAtMinutes = MARKET_OPEN_HOUR * 60 + MARKET_OPEN_MINUTE;
  const closesAtMinutes = MARKET_CLOSE_HOUR * 60 + MARKET_CLOSE_MINUTE;

  if (marketMinutes < opensAtMinutes) {
    return {
      closesAt,
      isOpen: false,
      nextOpenAt: opensAt,
      opensAt,
      status: 'pre_open',
    };
  }

  if (marketMinutes >= closesAtMinutes) {
    const nextTradingDay = getNextTradingDay(parts);

    return {
      closesAt,
      isOpen: false,
      nextOpenAt: getUtcDateForNewYorkTime(
        nextTradingDay.year,
        nextTradingDay.month,
        nextTradingDay.day,
        MARKET_OPEN_HOUR,
        MARKET_OPEN_MINUTE,
      ),
      opensAt,
      status: 'after_close',
    };
  }

  return {
    closesAt,
    isOpen: true,
    nextOpenAt: opensAt,
    opensAt,
    status: 'regular_open',
  };
}
