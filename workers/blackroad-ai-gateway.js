var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// ../../../../../opt/homebrew/lib/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// ../../../../../opt/homebrew/lib/node_modules/wrangler/node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// ../../../../../opt/homebrew/lib/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// src/index.js
var index_default = {
  async fetch(request, env2) {
    const url = new URL(request.url);
    const path = url.pathname;
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-BlackRoad-Chat"
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    try {
      if (path === "/healthz" || path === "/health") {
        return json({ status: "ok", gateway: "blackroad-ai-gateway", version: 2, ts: (/* @__PURE__ */ new Date()).toISOString() }, 200, cors);
      }
      if (path === "/" && request.method === "GET") {
        return json(API_DOCS, 200, cors);
      }
      if (path === "/v1/models" && request.method === "GET") {
        return json({
          object: "list",
          data: MODEL_TABLE.map((m) => ({
            id: m.id,
            object: "model",
            created: 171e7,
            owned_by: `blackroad-${m.provider}`,
            provider: m.provider,
            speed: m.speed || "standard",
            tier: m.tier || "standard"
          }))
        }, 200, cors);
      }
      if (path === "/v1/providers" && request.method === "GET") {
        return json({ providers: PROVIDERS.map((p) => ({ name: p.name, format: p.format })) }, 200, cors);
      }
      const authHeader = request.headers.get("Authorization") || "";
      const token = authHeader.replace(/^Bearer\s+/i, "").trim();
      const isAnonymousChat = path === "/v1/chat/completions" && !token && request.headers.get("X-BlackRoad-Chat") === "true";
      if (path === "/v1/chat/completions" && request.method === "POST") {
        let keyData = null;
        if (isAnonymousChat) {
          keyData = { name: "anonymous-chat", tier: "starter", rate_limit: 10, daily_limit: 50, user_id: "anonymous" };
        } else if (token) {
          keyData = await validateApiKey(env2, token);
          if (!keyData) {
            return json({ error: { message: "Invalid API key. Get one at https://blackroad.io/signup", type: "auth_error", code: "invalid_api_key" } }, 401, cors);
          }
        } else {
          return json({ error: { message: "API key required. Set Authorization: Bearer br-xxx or get a key at https://blackroad.io/signup", type: "auth_error", code: "missing_api_key" } }, 401, cors);
        }
        const rateLimitResult = await checkRateLimit(env2, keyData);
        if (!rateLimitResult.allowed) {
          return json({
            error: {
              message: `Rate limit exceeded. ${rateLimitResult.reason}`,
              type: "rate_limit_error",
              code: "rate_limit_exceeded"
            }
          }, 429, { ...cors, "Retry-After": "60", "X-RateLimit-Limit": String(keyData.rate_limit || 60), "X-RateLimit-Remaining": "0" });
        }
        const result = await handleChatCompletions(request, env2, cors, keyData);
        env2.ctx?.waitUntil?.(logUsage(env2, keyData, request));
        return result;
      }
      if (path === "/v1/keys/create" && request.method === "POST") {
        const adminKey = env2.ADMIN_API_KEY;
        if (!adminKey || token !== adminKey) {
          return json({ error: { message: "Admin access required", type: "auth_error" } }, 403, cors);
        }
        return await handleCreateKey(request, env2, cors);
      }
      if (path === "/v1/keys/usage" && request.method === "GET") {
        if (!token) return json({ error: { message: "API key required" } }, 401, cors);
        const keyData = await validateApiKey(env2, token);
        if (!keyData) return json({ error: { message: "Invalid API key" } }, 401, cors);
        return await handleGetUsage(env2, keyData, cors);
      }
      if (path === "/v1/fleet") {
        return json({ fleet: FLEET_NODES }, 200, cors);
      }
      if (path === "/v1/fleet/health") {
        const start = Date.now();
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 8e3);
          const res = await fetch("http://159.65.43.12:11435/api/tags", { signal: controller.signal });
          clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            const modelCount = data.models?.length || 0;
            const modelNames = (data.models || []).map((m) => m.name);
            return json({
              fleet_health: "online",
              tunnel: "ollama.blackroad.io",
              models: modelCount,
              model_list: modelNames,
              latency_ms: Date.now() - start,
              tops: 52,
              nodes: FLEET_NODES.map((n) => ({ name: n.name, models: n.models.length })),
              checked_at: (/* @__PURE__ */ new Date()).toISOString()
            }, 200, cors);
          }
          return json({ fleet_health: "error", latency_ms: Date.now() - start }, 502, cors);
        } catch (e) {
          return json({ fleet_health: "offline", error: e.message, latency_ms: Date.now() - start }, 503, cors);
        }
      }
      if (path === "/metrics") {
        const adminKey = env2.ADMIN_API_KEY;
        if (!adminKey || token !== adminKey) {
          return json({ error: { message: "Admin access required" } }, 403, cors);
        }
        return await handleMetrics(env2, cors);
      }
      return json({ error: "Not found. See / for API docs." }, 404, cors);
    } catch (err) {
      return json({ error: { message: err.message, type: "server_error" } }, 500, cors);
    }
  }
};
async function validateApiKey(env2, key) {
  if (!key || !key.startsWith("br-")) return null;
  try {
    const data = await env2.AI_STATE.get(`apikey:${key}`, "json");
    if (!data) return null;
    if (data.revoked) return null;
    if (data.expires_at && new Date(data.expires_at) < /* @__PURE__ */ new Date()) return null;
    return data;
  } catch {
    return null;
  }
}
__name(validateApiKey, "validateApiKey");
async function checkRateLimit(env2, keyData) {
  const rateLimit = keyData.rate_limit || TIER_LIMITS[keyData.tier]?.rpm || 20;
  const dailyLimit = keyData.daily_limit || TIER_LIMITS[keyData.tier]?.daily || 1e3;
  const key = keyData.name || keyData.user_id || "unknown";
  try {
    const minuteKey = `rl:${key}:${Math.floor(Date.now() / 6e4)}`;
    const minuteCount = parseInt(await env2.AI_STATE.get(minuteKey) || "0");
    if (minuteCount >= rateLimit) {
      return { allowed: false, reason: `${rateLimit} requests per minute limit reached. Upgrade at https://blackroad.io/pricing` };
    }
    const dayKey = `rl:${key}:day:${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`;
    const dayCount = parseInt(await env2.AI_STATE.get(dayKey) || "0");
    if (dayCount >= dailyLimit) {
      return { allowed: false, reason: `${dailyLimit} requests per day limit reached. Upgrade at https://blackroad.io/pricing` };
    }
    await env2.AI_STATE.put(minuteKey, String(minuteCount + 1), { expirationTtl: 120 });
    await env2.AI_STATE.put(dayKey, String(dayCount + 1), { expirationTtl: 86400 * 2 });
    return { allowed: true, remaining: rateLimit - minuteCount - 1 };
  } catch {
    return { allowed: true, remaining: rateLimit };
  }
}
__name(checkRateLimit, "checkRateLimit");
var TIER_LIMITS = {
  starter: { rpm: 10, daily: 50, models: ["starter"] },
  sovereign: { rpm: 60, daily: 5e3, models: ["starter", "fast", "standard"] },
  enterprise: { rpm: 300, daily: 5e4, models: ["starter", "fast", "standard", "premium"] }
};
async function handleCreateKey(request, env2, cors) {
  const body = await request.json();
  const name = body.name || `key-${Date.now()}`;
  const tier = body.tier || "starter";
  const userId = body.user_id || body.email || "unknown";
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  const key = "br-" + Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
  const keyData = {
    name,
    key_prefix: key.slice(0, 10) + "...",
    tier,
    user_id: userId,
    rate_limit: TIER_LIMITS[tier]?.rpm || 20,
    daily_limit: TIER_LIMITS[tier]?.daily || 1e3,
    created_at: (/* @__PURE__ */ new Date()).toISOString(),
    revoked: false
  };
  await env2.AI_STATE.put(`apikey:${key}`, JSON.stringify(keyData));
  try {
    await env2.DB.prepare(
      `INSERT INTO api_keys (key_hash, name, tier, user_id, created_at) VALUES (?, ?, ?, ?, ?)`
    ).bind(key.slice(0, 10), name, tier, userId, keyData.created_at).run();
  } catch {
  }
  return json({
    key,
    name,
    tier,
    rate_limit: keyData.rate_limit,
    daily_limit: keyData.daily_limit,
    message: "Store this key securely. It will not be shown again."
  }, 201, cors);
}
__name(handleCreateKey, "handleCreateKey");
async function handleGetUsage(env2, keyData, cors) {
  const key = keyData.name || keyData.user_id || "unknown";
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const dayKey = `rl:${key}:day:${today}`;
  const dayCount = parseInt(await env2.AI_STATE.get(dayKey) || "0");
  const limits = TIER_LIMITS[keyData.tier] || TIER_LIMITS.free;
  return json({
    tier: keyData.tier,
    usage: {
      today: dayCount,
      daily_limit: limits.daily,
      remaining: Math.max(0, limits.daily - dayCount),
      rate_limit_rpm: limits.rpm
    },
    key_prefix: keyData.key_prefix || key.slice(0, 10),
    created_at: keyData.created_at,
    upgrade_url: "https://blackroad.io/pricing"
  }, 200, cors);
}
__name(handleGetUsage, "handleGetUsage");
async function logUsage(env2, keyData, request) {
  try {
    const key = keyData.name || keyData.user_id || "unknown";
    const totalKey = "metrics:total_requests";
    const count3 = parseInt(await env2.AI_STATE.get(totalKey) || "0") + 1;
    await env2.AI_STATE.put(totalKey, String(count3));
    const userKey = `metrics:user:${key}`;
    const uCount = parseInt(await env2.AI_STATE.get(userKey) || "0") + 1;
    await env2.AI_STATE.put(userKey, String(uCount));
  } catch {
  }
}
__name(logUsage, "logUsage");
async function handleMetrics(env2, cors) {
  const total = parseInt(await env2.AI_STATE.get("metrics:total_requests") || "0");
  const providerCounts = {};
  for (const p of PROVIDERS) {
    const c = parseInt(await env2.AI_STATE.get(`metrics:provider:${p.name}`) || "0");
    if (c > 0) providerCounts[p.name] = c;
  }
  return json({
    total_requests: total,
    by_provider: providerCounts,
    tiers: TIER_LIMITS
  }, 200, cors);
}
__name(handleMetrics, "handleMetrics");
var PROVIDERS = [
  { name: "ollama-fleet", url: null, keyEnv: null, format: "ollama" },
  { name: "groq", url: "https://api.groq.com/openai/v1", keyEnv: "GROQ_API_KEY", format: "openai" },
  { name: "together", url: "https://api.together.xyz/v1", keyEnv: "TOGETHER_API_KEY", format: "openai" },
  { name: "deepseek", url: "https://api.deepseek.com", keyEnv: "DEEPSEEK_API_KEY", format: "openai" },
  { name: "xai", url: "https://api.x.ai/v1", keyEnv: "XAI_API_KEY", format: "openai" },
  { name: "openai", url: "https://api.openai.com/v1", keyEnv: "OPENAI_API_KEY", format: "openai" },
  { name: "anthropic", url: "https://api.anthropic.com/v1", keyEnv: "ANTHROPIC_API_KEY", format: "anthropic" },
  { name: "gemini", url: "https://generativelanguage.googleapis.com/v1beta", keyEnv: "GEMINI_API_KEY", format: "gemini" }
];
var FLEET_NODES = [
  { name: "cecilia", ip: "192.168.4.96", port: 11434, models: ["qwen3:8b", "llama3:8b-instruct-q4_K_M", "cece:latest", "cece2:latest", "codellama:7b", "qwen2.5-coder:3b", "llama3.2:3b", "deepseek-r1:1.5b", "tinyllama:latest"] },
  { name: "octavia", ip: "192.168.4.101", port: 11434, models: ["phi3.5:latest", "gemma2:2b", "codellama:7b", "llama3.2:3b", "llama3.2:1b", "deepseek-r1:1.5b", "qwen2.5:1.5b", "tinyllama:latest"] },
  { name: "lucidia", ip: "192.168.4.38", port: 11434, models: ["qwen2.5:3b", "lucidia:latest", "llama3.2:1b", "tinyllama:latest", "qwen2.5:1.5b"] },
  { name: "aria", ip: "192.168.4.98", port: 11434, models: ["qwen2.5-coder:3b", "llama3.2:3b", "llama3.2:1b", "deepseek-r1:1.5b", "tinyllama:latest"] }
];
var MODEL_TABLE = [
  // Starter tier — Groq (LPU, fastest, free)
  { id: "llama-3.3-70b-versatile", provider: "groq", speed: "fastest", tier: "starter" },
  { id: "llama-3.1-8b-instant", provider: "groq", speed: "fastest", tier: "starter" },
  { id: "llama-3.1-70b-versatile", provider: "groq", speed: "fastest", tier: "starter" },
  { id: "mixtral-8x7b-32768", provider: "groq", speed: "fastest", tier: "starter" },
  { id: "gemma2-9b-it", provider: "groq", speed: "fastest", tier: "starter" },
  { id: "deepseek-r1-distill-llama-70b", provider: "groq", speed: "fastest", tier: "starter" },
  // Fast tier — Together + DeepSeek
  { id: "meta-llama/Llama-3.3-70B-Instruct-Turbo", provider: "together", speed: "fast", tier: "fast" },
  { id: "meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo", provider: "together", speed: "fast", tier: "fast" },
  { id: "Qwen/Qwen2.5-72B-Instruct-Turbo", provider: "together", speed: "fast", tier: "fast" },
  { id: "deepseek-ai/DeepSeek-R1", provider: "together", speed: "standard", tier: "fast" },
  { id: "deepseek-ai/DeepSeek-V3", provider: "together", speed: "standard", tier: "fast" },
  { id: "mistralai/Mixtral-8x22B-Instruct-v0.1", provider: "together", speed: "fast", tier: "fast" },
  { id: "deepseek-chat", provider: "deepseek", speed: "standard", tier: "fast" },
  { id: "deepseek-reasoner", provider: "deepseek", speed: "standard", tier: "fast" },
  // Standard tier — xAI, OpenAI, Gemini
  { id: "grok-3", provider: "xai", speed: "fast", tier: "standard" },
  { id: "grok-3-mini", provider: "xai", speed: "fast", tier: "standard" },
  { id: "grok-2", provider: "xai", speed: "fast", tier: "standard" },
  { id: "gpt-4o", provider: "openai", speed: "standard", tier: "standard" },
  { id: "gpt-4o-mini", provider: "openai", speed: "fast", tier: "standard" },
  { id: "gpt-4-turbo", provider: "openai", speed: "standard", tier: "standard" },
  { id: "o4-mini", provider: "openai", speed: "standard", tier: "standard" },
  { id: "o3-mini", provider: "openai", speed: "standard", tier: "standard" },
  { id: "gemini-2.0-flash", provider: "gemini", speed: "fast", tier: "standard" },
  { id: "gemini-2.0-pro", provider: "gemini", speed: "standard", tier: "standard" },
  { id: "gemini-1.5-pro", provider: "gemini", speed: "standard", tier: "standard" },
  { id: "gemini-1.5-flash", provider: "gemini", speed: "fast", tier: "standard" },
  // Premium tier — Anthropic
  { id: "claude-opus-4-6", provider: "anthropic", speed: "standard", tier: "premium" },
  // Local fleet — Ollama on Pi nodes (sovereign, no cloud dependency)
  { id: "qwen3:8b", provider: "ollama-fleet", speed: "local", tier: "starter", node: "cecilia" },
  { id: "llama3:8b-instruct-q4_K_M", provider: "ollama-fleet", speed: "local", tier: "starter", node: "cecilia" },
  { id: "cece:latest", provider: "ollama-fleet", speed: "local", tier: "starter", node: "cecilia" },
  { id: "codellama:7b", provider: "ollama-fleet", speed: "local", tier: "starter", node: "cecilia" },
  { id: "phi3.5:latest", provider: "ollama-fleet", speed: "local", tier: "starter", node: "octavia" },
  { id: "gemma2:2b", provider: "ollama-fleet", speed: "local", tier: "starter", node: "octavia" },
  { id: "tinyllama:latest", provider: "ollama-fleet", speed: "local", tier: "starter", node: "cecilia" },
  { id: "deepseek-r1:1.5b", provider: "ollama-fleet", speed: "local", tier: "starter", node: "cecilia" },
  { id: "llama3.2:3b", provider: "ollama-fleet", speed: "local", tier: "starter", node: "cecilia" },
  { id: "llama3.2:1b", provider: "ollama-fleet", speed: "local", tier: "starter", node: "lucidia" },
  { id: "qwen2.5:3b", provider: "ollama-fleet", speed: "local", tier: "starter", node: "lucidia" },
  { id: "qwen2.5-coder:3b", provider: "ollama-fleet", speed: "local", tier: "starter", node: "aria" },
  { id: "claude-sonnet-4-6", provider: "anthropic", speed: "fast", tier: "premium" },
  { id: "claude-haiku-4-5", provider: "anthropic", speed: "fastest", tier: "premium" }
];
function resolveModel(model) {
  const entry = MODEL_TABLE.find((m) => m.id === model);
  if (entry) return entry;
  const prefix = MODEL_TABLE.find((m) => model.startsWith(m.id));
  if (prefix) return prefix;
  if (model.includes("claude")) return { id: model, provider: "anthropic", tier: "premium" };
  if (model.includes("gpt") || model.includes("o1") || model.includes("o3") || model.includes("o4")) return { id: model, provider: "openai", tier: "standard" };
  if (model.includes("grok")) return { id: model, provider: "xai", tier: "standard" };
  if (model.includes("gemini")) return { id: model, provider: "gemini", tier: "standard" };
  if (model.includes("deepseek")) return { id: model, provider: "deepseek", tier: "fast" };
  if (model.includes("llama") || model.includes("mixtral") || model.includes("gemma")) return { id: model, provider: "groq", tier: "starter" };
  return { id: model, provider: "groq", tier: "starter" };
}
__name(resolveModel, "resolveModel");
function canAccessModel(keyTier, modelTier) {
  const tierOrder = ["starter", "fast", "standard", "premium"];
  return tierOrder.indexOf(keyTier) >= tierOrder.indexOf(modelTier || "starter");
}
__name(canAccessModel, "canAccessModel");
async function handleChatCompletions(request, env2, cors, keyData) {
  const startTime = Date.now();
  const requestId = `chatcmpl-${crypto.randomUUID().slice(0, 12)}`;
  const data = await request.json();
  const model = data.model || "llama-3.3-70b-versatile";
  const stream = data.stream || false;
  const resolved = resolveModel(model);
  if (!canAccessModel(keyData.tier, resolved.tier)) {
    return json({
      error: {
        message: `Model '${model}' requires ${resolved.tier} tier. You have ${keyData.tier} tier. Upgrade at https://blackroad.io/pricing`,
        type: "insufficient_tier",
        code: "model_access_denied",
        tier_required: resolved.tier,
        current_tier: keyData.tier
      }
    }, 403, cors);
  }
  const providerConfig = PROVIDERS.find((p) => p.name === resolved.provider);
  if (!providerConfig) {
    return json({ error: { message: `No provider for model ${model}`, type: "invalid_request_error" } }, 400, cors);
  }
  if (providerConfig.format === "ollama") {
    try {
      const fleetResult = await handleOllamaFleet(resolved, data, stream, requestId, startTime, cors, env2, keyData);
      const fleetBody = await fleetResult.clone().json().catch(() => null);
      if (fleetBody?.error) throw new Error(fleetBody.error.message || "fleet error");
      return fleetResult;
    } catch {
      const groqConfig = PROVIDERS.find((p) => p.name === "groq");
      if (groqConfig && env2[groqConfig.keyEnv]) {
        return await proxyToProvider(groqConfig, env2[groqConfig.keyEnv], { ...data, model: "llama-3.1-8b-instant" }, stream, requestId, startTime, cors, env2, keyData);
      }
    }
  }
  const apiKey = env2[providerConfig.keyEnv];
  if (!apiKey) {
    const fallbacks = ["groq", "together", "openai"];
    for (const fb of fallbacks) {
      const fbConfig = PROVIDERS.find((p) => p.name === fb);
      if (fbConfig && env2[fbConfig.keyEnv]) {
        return await proxyToProvider(fbConfig, env2[fbConfig.keyEnv], { ...data, model: getDefaultModel(fb) }, stream, requestId, startTime, cors, env2, keyData);
      }
    }
    return await handleOllamaFleet({ ...resolved, provider: "ollama-fleet", node: "cecilia" }, { ...data, model: "tinyllama:latest" }, stream, requestId, startTime, cors, env2, keyData);
  }
  if (providerConfig.format === "anthropic") {
    return await handleAnthropic(providerConfig, apiKey, data, stream, requestId, startTime, cors, env2, keyData);
  }
  if (providerConfig.format === "gemini") {
    return await handleGemini(providerConfig, apiKey, data, stream, requestId, startTime, cors, env2, keyData);
  }
  return await proxyToProvider(providerConfig, apiKey, data, stream, requestId, startTime, cors, env2, keyData);
}
__name(handleChatCompletions, "handleChatCompletions");
async function handleOllamaFleet(resolved, data, stream, requestId, startTime, cors, env2, keyData) {
  const targetNodeName = resolved.node || "cecilia";
  const node = FLEET_NODES.find((n) => n.name === targetNodeName) || FLEET_NODES[0];
  const ollamaModel = data.model || "tinyllama:latest";
  const messages = data.messages || [];
  const prompt = messages.map((m) => {
    if (m.role === "system") return `System: ${m.content}`;
    if (m.role === "assistant") return `Assistant: ${m.content}`;
    return m.content;
  }).join("\n\n");
  const ollamaUrl = "http://159.65.43.12:11435/api/generate";
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12e4);
    const ollamaResp = await fetch(ollamaUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: ollamaModel, prompt, stream: false }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!ollamaResp.ok) {
      const errText = await ollamaResp.text().catch(() => "Unknown error");
      return json({ error: { message: `Fleet node ${node.name} error: ${errText}`, type: "fleet_error", node: node.name } }, 502, cors);
    }
    const result = await ollamaResp.json();
    const content = result.response || "";
    try {
      const provKey = `metrics:provider:ollama-fleet`;
      const c = parseInt(await env2.AI_STATE.get(provKey) || "0") + 1;
      await env2.AI_STATE.put(provKey, String(c));
    } catch {
    }
    return json({
      id: requestId,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1e3),
      model: ollamaModel,
      provider: "ollama-fleet",
      node: node.name,
      choices: [{
        index: 0,
        message: { role: "assistant", content },
        finish_reason: "stop"
      }],
      usage: {
        prompt_tokens: result.prompt_eval_count || 0,
        completion_tokens: result.eval_count || 0,
        total_tokens: (result.prompt_eval_count || 0) + (result.eval_count || 0)
      },
      blackroad: {
        latency_ms: Date.now() - startTime,
        node: node.name,
        fleet_ip: node.ip,
        sovereign: true
      }
    }, 200, cors);
  } catch (err) {
    try {
      const fbResp = await fetch("http://159.65.43.12:11435/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "tinyllama:latest", prompt, stream: false })
      });
      if (fbResp.ok) {
        const fbResult = await fbResp.json();
        return json({
          id: requestId,
          object: "chat.completion",
          created: Math.floor(Date.now() / 1e3),
          model: "tinyllama:latest",
          provider: "ollama-fleet",
          node: "fallback",
          choices: [{ index: 0, message: { role: "assistant", content: fbResult.response || "" }, finish_reason: "stop" }],
          blackroad: { latency_ms: Date.now() - startTime, fallback: true, sovereign: true }
        }, 200, cors);
      }
    } catch {
    }
    return json({ error: { message: `Fleet inference failed: ${err.message}`, type: "fleet_error" } }, 503, cors);
  }
}
__name(handleOllamaFleet, "handleOllamaFleet");
function getDefaultModel(provider) {
  switch (provider) {
    case "groq":
      return "llama-3.3-70b-versatile";
    case "together":
      return "meta-llama/Llama-3.3-70B-Instruct-Turbo";
    case "openai":
      return "gpt-4o-mini";
    case "deepseek":
      return "deepseek-chat";
    case "xai":
      return "grok-3-mini";
    default:
      return "llama-3.3-70b-versatile";
  }
}
__name(getDefaultModel, "getDefaultModel");
async function proxyToProvider(config2, apiKey, data, stream, requestId, startTime, cors, env2, keyData) {
  const body = {
    model: data.model,
    messages: data.messages,
    stream,
    temperature: data.temperature ?? 0.7,
    max_tokens: data.max_tokens || data.max_completion_tokens || 4096
  };
  const response = await fetch(`${config2.url}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });
  incrementMetric(env2, config2.name);
  const latency = Date.now() - startTime;
  const rateHeaders = {
    "X-RateLimit-Limit": String(keyData?.rate_limit || 60),
    "X-Request-Id": requestId,
    "X-Provider": config2.name,
    "X-Latency-Ms": String(latency),
    "X-Tier": keyData?.tier || "starter"
  };
  if (stream) {
    return new Response(response.body, {
      status: response.status,
      headers: { ...cors, ...rateHeaders, "content-type": "text/event-stream", "cache-control": "no-cache" }
    });
  }
  const result = await response.json();
  if (result.choices) {
    result._blackroad = { provider: config2.name, latency_ms: latency, request_id: requestId, tier: keyData?.tier };
  }
  return json(result, response.status, { ...cors, ...rateHeaders });
}
__name(proxyToProvider, "proxyToProvider");
async function handleAnthropic(config2, apiKey, data, stream, requestId, startTime, cors, env2, keyData) {
  const messages = data.messages || [];
  const systemMsgs = messages.filter((m) => m.role === "system");
  const nonSystemMsgs = messages.filter((m) => m.role !== "system");
  const body = {
    model: data.model,
    max_tokens: data.max_tokens || 4096,
    messages: nonSystemMsgs.map((m) => ({ role: m.role, content: m.content })),
    stream
  };
  if (systemMsgs.length > 0) {
    body.system = systemMsgs.map((m) => m.content).join("\n\n");
  }
  const response = await fetch(`${config2.url}/messages`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify(body)
  });
  incrementMetric(env2, "anthropic");
  if (stream) {
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();
    transformAnthropicStream(response.body, writer, encoder, requestId, data.model).catch(() => writer.close());
    return new Response(readable, {
      headers: { ...cors, "content-type": "text/event-stream", "cache-control": "no-cache", "x-provider": "anthropic", "x-request-id": requestId }
    });
  }
  const result = await response.json();
  const text = result.content?.find((b) => b.type === "text")?.text || "";
  const latency = Date.now() - startTime;
  return json({
    id: requestId,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1e3),
    model: data.model,
    choices: [{ index: 0, message: { role: "assistant", content: text }, finish_reason: result.stop_reason === "end_turn" ? "stop" : result.stop_reason }],
    usage: { prompt_tokens: result.usage?.input_tokens || 0, completion_tokens: result.usage?.output_tokens || 0, total_tokens: (result.usage?.input_tokens || 0) + (result.usage?.output_tokens || 0) },
    _blackroad: { provider: "anthropic", latency_ms: latency, request_id: requestId, tier: keyData?.tier }
  }, 200, { ...cors, "x-provider": "anthropic", "x-request-id": requestId });
}
__name(handleAnthropic, "handleAnthropic");
async function transformAnthropicStream(body, writer, encoder, requestId, model) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const d = line.slice(6);
        if (d === "[DONE]") continue;
        try {
          const event = JSON.parse(d);
          if (event.type === "content_block_delta" && event.delta?.text) {
            await writer.write(encoder.encode(`data: ${JSON.stringify({
              id: requestId,
              object: "chat.completion.chunk",
              created: Math.floor(Date.now() / 1e3),
              model,
              choices: [{ index: 0, delta: { content: event.delta.text }, finish_reason: null }]
            })}

`));
          } else if (event.type === "message_stop") {
            await writer.write(encoder.encode(`data: ${JSON.stringify({
              id: requestId,
              object: "chat.completion.chunk",
              created: Math.floor(Date.now() / 1e3),
              model,
              choices: [{ index: 0, delta: {}, finish_reason: "stop" }]
            })}

`));
            await writer.write(encoder.encode("data: [DONE]\n\n"));
          }
        } catch {
        }
      }
    }
  } finally {
    await writer.close();
  }
}
__name(transformAnthropicStream, "transformAnthropicStream");
async function handleGemini(config2, apiKey, data, stream, requestId, startTime, cors, env2, keyData) {
  const messages = data.messages || [];
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const userContent = messages.filter((m) => m.role !== "system").map((m) => m.content).join("\n\n");
  const input = system ? `[System]
${system}

[User]
${userContent}` : userContent;
  const model = data.model || "gemini-2.0-flash";
  const endpoint = stream ? "streamGenerateContent" : "generateContent";
  const url = `${config2.url}/models/${model}:${endpoint}?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: input }] }],
      generationConfig: { maxOutputTokens: data.max_tokens || 4096, temperature: data.temperature ?? 0.7 }
    })
  });
  incrementMetric(env2, "gemini");
  if (stream) {
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();
    transformGeminiStream(response.body, writer, encoder, requestId, model).catch(() => writer.close());
    return new Response(readable, {
      headers: { ...cors, "content-type": "text/event-stream", "cache-control": "no-cache", "x-provider": "gemini", "x-request-id": requestId }
    });
  }
  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.find((p) => p.text)?.text || "";
  const latency = Date.now() - startTime;
  return json({
    id: requestId,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1e3),
    model,
    choices: [{ index: 0, message: { role: "assistant", content: text }, finish_reason: "stop" }],
    usage: { prompt_tokens: result.usageMetadata?.promptTokenCount || 0, completion_tokens: result.usageMetadata?.candidatesTokenCount || 0, total_tokens: result.usageMetadata?.totalTokenCount || 0 },
    _blackroad: { provider: "gemini", latency_ms: latency, request_id: requestId, tier: keyData?.tier }
  }, 200, { ...cors, "x-provider": "gemini", "x-request-id": requestId });
}
__name(handleGemini, "handleGemini");
async function transformGeminiStream(body, writer, encoder, requestId, model) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      try {
        const textMatch = buffer.match(/"text"\s*:\s*"([^"]*)"/);
        if (textMatch) {
          await writer.write(encoder.encode(`data: ${JSON.stringify({
            id: requestId,
            object: "chat.completion.chunk",
            created: Math.floor(Date.now() / 1e3),
            model,
            choices: [{ index: 0, delta: { content: textMatch[1] }, finish_reason: null }]
          })}

`));
          buffer = "";
        }
      } catch {
      }
    }
    await writer.write(encoder.encode(`data: ${JSON.stringify({
      id: requestId,
      object: "chat.completion.chunk",
      created: Math.floor(Date.now() / 1e3),
      model,
      choices: [{ index: 0, delta: {}, finish_reason: "stop" }]
    })}

`));
    await writer.write(encoder.encode("data: [DONE]\n\n"));
  } finally {
    await writer.close();
  }
}
__name(transformGeminiStream, "transformGeminiStream");
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, "content-type": "application/json" }
  });
}
__name(json, "json");
async function incrementMetric(env2, provider) {
  try {
    const key = "metrics:total_requests";
    const count3 = parseInt(await env2.AI_STATE.get(key) || "0") + 1;
    await env2.AI_STATE.put(key, String(count3));
    const pKey = `metrics:provider:${provider}`;
    const pCount = parseInt(await env2.AI_STATE.get(pKey) || "0") + 1;
    await env2.AI_STATE.put(pKey, String(pCount));
  } catch {
  }
}
__name(incrementMetric, "incrementMetric");
var API_DOCS = {
  name: "BlackRoad AI Gateway",
  version: 2,
  description: "OpenAI-compatible multi-provider AI API. One key, 30+ models, 7 providers.",
  base_url: "https://api.blackroad.io",
  docs_url: "https://blackroad.io/docs",
  pricing_url: "https://blackroad.io/pricing",
  endpoints: {
    "POST /v1/chat/completions": "OpenAI-compatible chat (streaming supported)",
    "GET /v1/models": "List all available models",
    "GET /v1/providers": "List providers",
    "GET /v1/keys/usage": "Check your usage and limits",
    "GET /healthz": "Health check"
  },
  authentication: "Bearer token in Authorization header. Get a key at https://blackroad.io/signup",
  example: {
    curl: `curl -X POST https://api.blackroad.io/v1/chat/completions -H "Authorization: Bearer br-YOUR_KEY" -H "Content-Type: application/json" -d '{"model":"llama-3.3-70b-versatile","messages":[{"role":"user","content":"Hello"}]}'`,
    python: `from openai import OpenAI
client = OpenAI(base_url="https://api.blackroad.io/v1", api_key="br-YOUR_KEY")
response = client.chat.completions.create(model="llama-3.3-70b-versatile", messages=[{"role":"user","content":"Hello"}])
print(response.choices[0].message.content)`
  },
  tiers: {
    starter: { price: "$0/mo", rpm: 10, daily: 50, models: "Groq + Sovereign Fleet (Ollama on Pi nodes)" },
    starter: { price: "$9/mo", rpm: 30, daily: 1e3, models: "+ Together AI, DeepSeek native" },
    pro: { price: "$29/mo", rpm: 60, daily: 5e3, models: "+ OpenAI, Gemini, Grok" },
    enterprise: { price: "$99/mo", rpm: 300, daily: 5e4, models: "+ Claude, priority routing" }
  },
  providers: ["groq", "together", "deepseek", "xai", "openai", "anthropic", "gemini"],
  model_count: MODEL_TABLE.length
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

