'use strict';
const $ = (id) => document.getElementById(id);
const state = { csrf: '', user: null, challenge: '', page: 'overview', epoch: 0, logQuery: new URLSearchParams(), logs: [], config: null, dirty: false, fingerprint: '', resolved: false, authEpoch: 0, errorRows: [], errorCursor: null, loading: false };
const names = { honeypot: '蜜罐监控', overview: '服务概览', analytics: '设备与流量', logs: '转发日志', errors: 'App 报错', config: '服务配置' };
const messages = { HONEYPOT_MONITOR_UNAVAILABLE: '无法读取宿主机蜜罐监控，请检查管理连接。', HONEYPOT_START_FAILED: '启动请求未确认，请刷新查看服务状态。', SEARCH_CONFIGURATION_REQUIRED: '开启联网搜索前，请填写 DeepSeek 搜索 API Key。', ADMIN_REQUIRED: '当前账号没有管理员权限。', NEWAPI_AUTH_FAILED: '登录信息或安全验证无效，请重试。', NEWAPI_CHALLENGE_EXPIRED: '验证码流程已失效，请重新登录。', NEWAPI_VERIFICATION_UNSUPPORTED: '当前登录验证方式暂不支持，请使用账号的两步验证码方式。', ADMIN_SESSION_EXPIRED: '登录已过期，请重新登录。', NEWAPI_UNAVAILABLE: '暂时无法连接 New API，请稍后重试。', CONFIGURATION_KEY_REQUIRED: '服务端尚未配置 ADMIN_CONFIG_ENCRYPTION_KEY，请先配置加密主密钥。', CONFIGURATION_LOCKED: '无法解密现有配置，请核对服务端加密主密钥。', CONFIGURATION_CONFLICT: '配置已被其他管理员更新。你的输入仍保留，请核对后刷新。', PUSH_CONFIGURATION_REQUIRED: '开启推送前，请填写 RAM 凭据及至少一个平台的 AppKey 和 AppSecret。', RATE_LIMITED: '操作过于频繁，请稍后重试。', CSRF_REJECTED: '登录校验失败，请刷新页面后重试。', INVALID_MESSAGE: '输入内容不符合要求，请检查后重试。' };
function node(tag, text, attrs = {}) { const e = document.createElement(tag); if (text !== undefined && text !== null) e.textContent = String(text); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else e.setAttribute(k, v); } return e; }
function notify(text, error = false) { $('notice').hidden = !text; $('notice').textContent = text; $('notice').className = error ? 'error' : ''; }
function time(raw) { const d = new Date(raw); return Number.isFinite(d.getTime()) ? d.toLocaleString('zh-CN', { hour12: false }) : '—'; }
function button(text, action, style = 'secondary') { const b = node('button', text, { type: 'button', class: style }); b.addEventListener('click', () => void action().catch(showError)); return b; }
function showError(e) { if(e.stale)return; notify(e.message || '读取失败，请重试。', true); }
function loginScreen() { state.authEpoch++;
  for(const id of ['config-fields','log-rows','error-rows','error-details','metrics','relay-info','server-info','status-cards','device-rows','push-info','traffic-summary','latency-summary','traffic-chart','latency-chart'])$(id).replaceChildren();
  resetHoneypot();
  clearAnalytics(); state.logQuery=new URLSearchParams(); $('log-filter').reset();
  $('traffic-since').textContent='';
  $('service-state').textContent='正在读取';$('devices-count').textContent='正在读取';$('device-empty').hidden=true;
  $('device-distribution').hidden=true;
  $('username').value='';$('password').value='';$('admin-name').textContent='';state.page='overview';
  for(const page of document.querySelectorAll('.page'))page.hidden=page.id!=='overview';
  for(const tab of document.querySelectorAll('nav [data-page]'))tab.classList.toggle('active',tab.dataset.page==='overview');
  $('page-title').textContent=names.overview;notify('');
 if($('error-dialog').open)$('error-dialog').close(); $('error-details').replaceChildren(); state.config=null; state.logs=[]; state.errorRows=[]; state.errorCursor=null; state.dirty=false; state.fingerprint=''; state.challenge=''; $('password').required=true; $('code').value=''; $('code-label').hidden=true; state.user = null; state.csrf = ''; state.epoch++; $('console').hidden = true; $('login-screen').hidden = false; }
async function api(path, { method = 'GET', body } = {}) {
  const authEpoch=state.authEpoch;
  let response;
  try { response = await fetch('/api/admin/v1' + path, { method, credentials: 'same-origin', redirect: 'error', headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(state.csrf ? { 'X-CSRF-Token': state.csrf } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(20000) }); } catch { throw new Error('网络连接失败，请重试。'); }
  let result; try { result = await response.json(); } catch { throw new Error('服务端返回了无法识别的响应。'); }
  if(authEpoch!==state.authEpoch)throw Object.assign(new Error(''),{stale:true});
  if (!response.ok) {
    const code = result.error?.code;
    if ((response.status === 401 || code === 'ADMIN_REQUIRED') && !path.startsWith('/auth/')) loginScreen();
    throw new Error(messages[code] || `操作失败（${response.status}）。请稍后重试。`);
  }
  return result;
}
function enter(result) { state.authEpoch++; state.user = result.user; state.csrf = result.csrf; state.challenge = ''; $('password').value = ''; $('code').value = ''; $('code-label').hidden = true; $('cancel-verification').hidden = true; $('login-error').textContent = ''; $('login-screen').hidden = true; $('console').hidden = false; $('admin-name').textContent = result.user.name; void load().catch(showError); }
$('login-form').addEventListener('submit', async e => {
  e.preventDefault(); const submit = $('login-form').querySelector('[type=submit]'); submit.disabled = true; $('login-error').textContent = '';
  try {
    const result = state.challenge ? await api('/auth/verify', { method: 'POST', body: { challengeId: state.challenge, code: $('code').value.trim() } }) : await api('/auth/login', { method: 'POST', body: { username: $('username').value.trim(), password: $('password').value } });
    if (result.requireVerification) { state.challenge = result.challengeId; $('code-label').hidden = false; $('cancel-verification').hidden = false; $('password').value = ''; $('password').required = false; $('code').focus(); } else enter(result);
  } catch (error) { $('login-error').textContent = error.message; } finally { submit.disabled = false; }
});
$('cancel-verification').addEventListener('click', () => { state.challenge = ''; $('code-label').hidden = true; $('cancel-verification').hidden = true; $('password').required = true; $('code').value = ''; });
$('logout').addEventListener('click', async () => { try { await api('/auth/logout', { method: 'POST', body: {} }); loginScreen(); } catch (e) { showError(e); } });
for (const b of document.querySelectorAll('[data-page]')) b.addEventListener('click', () => {
  if (state.dirty && !confirm('离开此页会放弃尚未保存的配置，是否离开？')) return;
  state.dirty = false; state.page = b.dataset.page;
  for (const page of document.querySelectorAll('.page')) page.hidden = page.id !== state.page;
  for (const tab of document.querySelectorAll('nav [data-page]')) tab.classList.toggle('active', tab.dataset.page === state.page);
  $('page-title').textContent = names[state.page]; notify(''); void load().catch(showError);
});
$('refresh').addEventListener('click', () => { if (state.page === 'config' && state.dirty && !confirm('刷新会放弃尚未保存的配置，是否刷新？')) return; void load().catch(showError); });
function details(target, values) { target.replaceChildren(); for (const [key, value] of Object.entries(values)) { const row = node('div'); row.append(node('dt', key), node('dd', value ?? '—')); target.append(row); } }
function uptime(seconds) { const s = Math.max(0, Math.floor(seconds)); return `${Math.floor(s / 86400)} 天 ${Math.floor(s % 86400 / 3600)} 小时 ${Math.floor(s % 3600 / 60)} 分钟`; }
function bytes(value) { if (!Number.isFinite(value)) return '—'; const units = ['B','KiB','MiB','GiB','TiB']; let n = value, i = 0; while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; } return `${n.toLocaleString('zh-CN', { maximumFractionDigits: i ? 1 : 0 })} ${units[i]}`; }
function milliseconds(value) { return Number.isFinite(value) ? `${Math.round(value).toLocaleString()} ms` : '—'; }
function summary(target, entries) { target.replaceChildren(); for (const [label, value] of entries) { const item = node('div'); item.append(node('span', label), node('strong', value)); target.append(item); } }
function chart(id, points, series, emptyText, format) {
  const target = $(id); target.replaceChildren();
  const values = points.flatMap(p => series.map(s => p[s.key])).filter(Number.isFinite), peak = Math.max(0, ...values), maximum = Math.max(1, peak);
  if (!values.length) { target.append(node('p', emptyText, { class: 'chart-empty' })); return; }
  target.append(node('div', format(peak), { class: 'chart-scale' }));
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox','0 0 600 160'); svg.setAttribute('preserveAspectRatio','none'); svg.setAttribute('role','img'); svg.setAttribute('aria-label', `${series.map(s => s.label).join('与')}，最近一小时趋势`);
  for (const y of [10, 80, 150]) { const line = document.createElementNS(svg.namespaceURI, 'line'); for (const [key, value] of Object.entries({x1:0,x2:600,y1:y,y2:y,class:'chart-grid'})) line.setAttribute(key,String(value)); svg.append(line); }
  for (const s of series) {
    let segment = [];
    function draw() { if (!segment.length) return; const line = document.createElementNS(svg.namespaceURI,'polyline'); line.setAttribute('points',segment.join(' ')); line.setAttribute('class',`chart-line ${s.color}`); svg.append(line); segment=[]; }
    points.forEach((p, i) => {
      const value = p[s.key]; if (!Number.isFinite(value)) { draw(); return; }
      const x = 4 + i / Math.max(1,points.length - 1) * 592, y = 150 - value / maximum * 140; segment.push(`${x},${y}`);
      const dot = document.createElementNS(svg.namespaceURI,'circle'); dot.setAttribute('cx',x); dot.setAttribute('cy',y); dot.setAttribute('r','3'); dot.setAttribute('class',`chart-dot ${s.color}`);
      const title = document.createElementNS(svg.namespaceURI,'title'); title.textContent = `${time(p.at)} · ${s.label} ${format(value)}`; dot.append(title); svg.append(dot);
    }); draw();
  }
  target.append(svg);
  const axis = node('div',null,{class:'chart-axis'}); for (const p of [points[0],points.at(-1)]) axis.append(node('span',new Date(p.at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}))); target.append(axis);
}
function renderMonitoring(m, connections) {
  summary($('traffic-summary'), [['累计转发',bytes(m?.traffic?.totalBytes)], ['近一分钟平均',m?.traffic ? `${bytes(m.traffic.bytesPerSecond)}/s` : '—'], ['电脑 → 客户端',bytes(m?.traffic?.hostToClientBytes)], ['客户端 → 电脑',bytes(m?.traffic?.clientToHostBytes)]]);
  summary($('latency-summary'), [['平均延迟',milliseconds(m?.latency?.averageMs)], ['P95 延迟',milliseconds(m?.latency?.p95Ms)]]);
  const trend = m?.trend ?? [];
  chart('traffic-chart',trend,[{key:'hostToClientBytes',label:'电脑 → 客户端',color:'series-blue'},{key:'clientToHostBytes',label:'客户端 → 电脑',color:'series-teal'}],'暂无转发流量数据',bytes);
  chart('latency-chart',trend,[{key:'averageMs',label:'平均延迟',color:'series-blue'},{key:'p95Ms',label:'P95 延迟',color:'series-teal'}],connections ? '等待设备心跳样本（通常 25 秒）' : '当前没有设备连接，暂无心跳样本',milliseconds);
  $('traffic-since').textContent = m ? `统计自 ${time(m.since)}（重启后重置）。转发消息量含封装，不重复计量；不含心跳与网络协议开销。` : '暂无统计数据';
}
let honeypotStarting = false
function resetHoneypot(message = '正在读取') {
  $('hp-state').textContent = message
  $('hp-details').replaceChildren()
  $('hp-rows').replaceChildren()
  $('hp-records-state').textContent = ''
  $('hp-start').disabled = true
}
function renderHoneypot(v) {
  const states = { active:'运行中', inactive:'已停止', failed:'启动失败', activating:'启动中', deactivating:'停止中' }
  $('hp-state').textContent = v.loaded ? (states[v.state] || v.state) : '服务未安装或未加载'
  $('hp-start').disabled = honeypotStarting || !v.loaded || !['inactive','failed'].includes(v.state)
  details($('hp-details'), { '健康探针': v.responding ? '响应正常' : '无响应', '自动重启次数':v.restarts, '检查时间':time(v.checkedAt) })
  const rows = $('hp-rows')
  rows.replaceChildren()
  const reasons = { bait_path:'访问诱饵路径', direct_honeypot:'直接访问', client_telemetry:'遥测请求', canary_key_reuse:'诱饵令牌复用', login_burst:'登录突增', refresh_flood:'刷新请求突增' }
  for (const entry of v.records?.items || []) {
    const reason = entry.trigger.replace(/^quarantined:/,'').replace(/_\d+$/,'')
    const label = (entry.trigger.startsWith('quarantined:') ? '隔离中 · ' : '') + (reasons[reason] || '其他触发')
    const signals = [entry.crossIp && '令牌跨 IP',entry.xffMismatch && '转发头与来源不符'].filter(Boolean)
    const row = node('tr')
    for (const cell of [time(entry.at),entry.ip || '未知',label,entry.method+' '+entry.path,signals.join('、') || '—']) row.append(node('td',cell))
    rows.append(row)
  }
  const notes = []
  if (!v.records) notes.push('取证日志读取失败')
  else {
    if (!v.records.items.length) notes.push('当前范围暂无可展示记录')
    if (v.records.skipped) notes.push('部分记录格式异常')
    if (v.records.limited) notes.push('大文件仅展示末尾记录')
  }
  $('hp-records-state').textContent = notes.join(' · ')
}
$('hp-start').addEventListener('click', async () => {
  if (honeypotStarting) return
  const epoch = state.epoch
  honeypotStarting = true
  $('hp-start').disabled = true
  $('hp-state').textContent = '正在启动'
  try {
    await api('/honeypot/start', {method:'POST'})
    if (epoch === state.epoch) {
      honeypotStarting = false
      await load()
    }
  } catch (error) {
    if (epoch === state.epoch) { resetHoneypot('启动结果待核对，请刷新'); showError(error) }
  } finally { honeypotStarting = false }
})
async function load() {
  if (!state.user) return; const epoch = ++state.epoch, page = state.page; state.loading=true; $('refresh').disabled = true; $('more-errors').disabled=true; $('more-logs').disabled=true;
  if(page==='errors'){state.errorCursor=null;$('more-errors').hidden=true;}
  if(page==='logs'){state.logs=[];$('log-rows').replaceChildren();$('log-empty').hidden=true;$('more-logs').hidden=true;}
  try {
    if (page === 'overview') {
      const v = await api('/overview'); if (epoch !== state.epoch) return;
      notify('');
      $('metrics').replaceChildren(); for (const [label, value] of [['24 小时请求', v.requests], ['24 小时失败', v.failures], ['当前连接', v.relay?.connections], ['待处理 App 报错', v.appErrors]]) { const card = node('div', null, { class: 'metric' }); card.append(node('span', label), node('strong', Number(value ?? 0).toLocaleString())); $('metrics').append(card); }
      $('service-state').textContent = '服务在线';
      renderMonitoring(v.relay?.monitoring, v.relay?.connections);
      $('status-cards').replaceChildren(); for (const [label, ok, value] of [['转发服务', true, '运行中'], ['设备存储', Boolean(v.relay?.storageReady), v.relay?.storageReady ? '就绪' : '不可用'], ['管理数据', true, '就绪'], ['New API 管理员验证', true, '正常']]) { const card = node('div', null, { class: 'status-card' }); const status = node('strong', value, { class: ok ? 'status-ok' : 'status-error' }); card.append(node('span', label), status); $('status-cards').append(card); }
      details($('server-info'), { '进程运行时间': uptime(v.relay?.uptimeSeconds ?? 0), '进程内存': v.relay?.memoryBytes == null ? '—' : `${(v.relay.memoryBytes / 1048576).toFixed(1)} MB`, '更新时间': time(Date.now()) });
      const devices = v.relay?.onlineDevices ?? []; $('device-rows').replaceChildren(); $('devices-count').textContent = `${devices.length} 台在线`; $('device-empty').hidden = devices.length > 0;
      const hosts = devices.filter(d => d.role === 'host').length, clients = devices.length - hosts; $('device-distribution').hidden = !devices.length; $('hosts-count').textContent = `电脑端 ${hosts}`; $('clients-count').textContent = `客户端 ${clients}`; $('device-bar').max = devices.length || 1; $('device-bar').value = hosts;
      for (const d of devices) { const tr = node('tr'); for (const value of [d.name, d.role === 'host' ? '电脑端' : '客户端', d.platform, d.version || '—', d.ip || '—', d.region, milliseconds(d.rttMs), d.connectedAt ? time(d.connectedAt) : '—']) tr.append(node('td', value)); $('device-rows').append(tr); }
      details($('relay-info'), { 'HTTP 请求总数（本次运行）': v.relay?.requests ?? 0, '失败请求（本次运行）': v.relay?.errors ?? 0, '认证失败（本次运行）': v.relay?.authenticationFailures ?? 0, '未写入的日志': v.droppedLogs ?? 0, '转发日志保留': '7 天', 'App 报错保留': '30 天' });
      details($('push-info'), { '公告推送': v.push?.configured ? '已启用' : '未启用', '同步状态': v.push?.configured ? v.push.ready ? '同步正常' : '同步异常，正在重试' : '等待配置', '配置应用': v.configurationError ? '配置已保存，推送启动失败' : '正常' });
      if (v.configurationError) notify('配置已保存，但推送服务启动失败。请核对 EMAS 配置及服务端日志。', true);
    } else if (page === 'honeypot') {
      try {
        const value = await api('/honeypot')
        if (epoch === state.epoch) { notify(''); renderHoneypot(value) }
      } catch (error) {
        if (epoch !== state.epoch) return
        resetHoneypot('监控暂不可用')
        throw error
      }
    } else if (page === 'analytics') { await loadAnalytics(epoch); } else if (page === 'logs') { await loadLogs(false, epoch); }
    else if (page === 'errors') { await loadErrors(false,epoch); }
    else { const v = await api('/config'); if (epoch !== state.epoch) return; renderConfig(v); }
  } catch (error) { if (epoch === state.epoch && page === 'overview') { $('service-state').textContent = '状态读取失败'; $('devices-count').textContent = '状态未知'; for (const id of ['metrics','status-cards','server-info','relay-info','device-rows','push-info','traffic-summary','latency-summary','traffic-chart','latency-chart']) $(id).replaceChildren(); $('traffic-since').textContent=''; $('device-distribution').hidden = true; $('device-empty').hidden = true; } throw error;
  } finally { if (epoch === state.epoch) {state.loading=false;$('refresh').disabled=false;$('more-errors').disabled=false;$('more-logs').disabled=false;} }
}
$('log-filter').addEventListener('submit', e => { e.preventDefault(); state.logQuery = new URLSearchParams(); const status = $('log-status').value; if (status === 'errors') state.logQuery.set('errors', 'true'); else if (status) state.logQuery.set('status', status); if ($('log-ip').value.trim()) state.logQuery.set('ip',$('log-ip').value.trim()); if ($('log-route').value.trim()) state.logQuery.set('route', $('log-route').value.trim()); void load().catch(showError); });
function clearAnalytics() {
  for (const id of ['usage-metrics','region-rows','signal-rows','install-rows']) $(id).replaceChildren();
  state.installBefore=null; $('more-installs').hidden=true;
}
function tableRow(id, values) {
  const row=node('tr');
  for(const value of values) { const cell=node('td'); cell.append(value instanceof Node ? value : String(value)); row.append(cell); }
  $(id).append(row);
}
function emptyRow(id, columns, text) {
  const row=node('tr'); row.append(node('td',text,{colspan:columns,class:'empty'})); $(id).append(row);
}
async function loadAnalytics(epoch, before=null) {
  const v=await api('/analytics'+(before?'?before='+encodeURIComponent(before):''));
  if(epoch!==state.epoch || state.page!=='analytics')return;
  if(!before) {
    clearAnalytics(); notify('');
    const total=v.totals.plugin+v.totals.app;
    for (const [label,value] of [['插件安装',v.totals.plugin],['App 安装',v.totals.app],['近 7 天新增',v.totals.recent],['已连接过中转',v.connectedDevices],['当前在线',v.connections]]) {
      const card=node('div',null,{class:'metric'});card.append(node('span',label),node('strong',value.toLocaleString()));$('usage-metrics').append(card);
    }
    const counts=new Map(v.regions.map(row=>[row.region,row.count]));
    for(const region of Object.keys(v.onlineByRegion))if(!counts.has(region))counts.set(region,0);
    for(const [region,count] of counts) tableRow('region-rows',[region,count,total?(100*count/total).toFixed(1)+'%':'—',v.onlineByRegion[region]||0]);
    if(!counts.size)emptyRow('region-rows',4,'暂无安装或在线地域数据');
    for(const r of v.traffic) {
      const flags=[];
      if(r.requests>=600)flags.push('请求量偏高');
      if(r.denied>=10)flags.push('鉴权失败 '+r.denied+' 次');
      if(r.limited)flags.push('限流 '+r.limited+' 次');
      if(r.failed)flags.push('服务端错误 '+r.failed+' 次');
      const address=node('span',r.ip);address.append(node('small',r.region));
      tableRow('signal-rows',[address,r.requests,flags.join(' · '),button('查看请求',async()=>{
        $('log-filter').reset();$('log-ip').value=r.ip; state.logQuery=new URLSearchParams({ip:r.ip});
        document.querySelector('nav [data-page="logs"]').click();
      },'quiet')]);
    }
    if(!v.traffic.length)emptyRow('signal-rows',4,'最近 15 分钟未发现符合条件的请求');
  }
  for(const r of v.items)tableRow('install-rows',['#'+r.number,r.kind==='plugin'?'插件':'App',r.platform,r.version,r.region,time(r.firstSeen),time(r.lastSeen)]);
  if(!before&&!v.items.length)emptyRow('install-rows',7,'尚未收到用户开启统计后的首次上报');
  state.installBefore=v.next;$('more-installs').hidden=!v.next;
}
$('more-installs').addEventListener('click',async()=>{
  if(state.loading||!state.installBefore)return;
  const btn=$('more-installs');btn.disabled=true;
  try{await loadAnalytics(state.epoch,state.installBefore);}catch(e){showError(e);}finally{btn.disabled=false;}
});
async function loadLogs(more, epoch = state.epoch) {
  const query = new URLSearchParams(state.logQuery); if (more && state.logs.length) query.set('before', state.logs.at(-1).id);
  const v = await api('/logs?' + query); if (epoch !== state.epoch || state.page !== 'logs') return;
  state.logs = more ? [...state.logs, ...v.items] : v.items; $('log-rows').replaceChildren(); $('log-empty').hidden = state.logs.length > 0; $('more-logs').hidden = v.items.length < 50;
  for (const r of state.logs) { const tr = node('tr'); tr.append(node('td', time(r.at)), node('td', r.ip || '—'), node('td', `${r.method} ${r.route}`, { class: 'code' }), node('td', r.status, { class: r.status >= 400 ? 'failure' : '' }), node('td', `${r.durationMs} ms`)); const last = node('td', r.code || '—', { class: 'code' }); last.append(node('small', r.requestId)); tr.append(last); $('log-rows').append(tr); }
}
$('more-logs').addEventListener('click', async () => { if(state.loading)return; $('more-logs').disabled = true; try { await loadLogs(true); } catch (e) { showError(e); } finally { $('more-logs').disabled = false; } });
$('unresolved').addEventListener('change', () => void load().catch(showError));
async function loadErrors(more,epoch=state.epoch) {
  const query=new URLSearchParams(); if($('unresolved').checked)query.set('unresolved','true');if(more&&state.errorCursor)query.set('cursor',state.errorCursor);
  const value=await api('/errors?'+query);if(epoch!==state.epoch||state.page!=='errors')return;
  state.errorRows=more?[...state.errorRows,...value.items]:value.items;state.errorCursor=value.nextCursor;renderErrors(state.errorRows);$('more-errors').hidden=!value.nextCursor;
}
$('more-errors').addEventListener('click',async()=>{if(state.loading)return;$('more-errors').disabled=true;try{await loadErrors(true);}catch(e){showError(e);}finally{$('more-errors').disabled=false;}});
function renderErrors(rows) {
  $('error-rows').replaceChildren(); $('error-empty').hidden = rows.length > 0;
  for (const r of rows) { const tr = node('tr'); const cell = node('td'); cell.append(button(r.errorType, () => openError(r), 'quiet'), node('small', r.code, { class: 'code' })); tr.append(cell, node('td', r.platform), node('td', `${r.count} 次 / ${r.devices} 台`), node('td', time(r.lastSeen)), node('td', r.resolved ? '已处理' : '未处理', { class: r.resolved ? '' : 'failure' })); $('error-rows').append(tr); }
}
async function openError(row) {
  const epoch=state.epoch,authEpoch=state.authEpoch;
  const value = await api('/errors/' + row.fingerprint); if(epoch!==state.epoch||authEpoch!==state.authEpoch||state.page!=='errors')return; state.fingerprint = row.fingerprint; state.resolved = row.resolved; $('resolve-error').textContent = row.resolved ? '重新标记为未处理' : '标记已处理'; $('error-details').replaceChildren();
  for (const sample of value.items) { const item = node('article', null, { class: 'error-sample' }); item.append(node('p', `${sample.errorType} · ${sample.code}`), node('p', `${sample.platform} · ${sample.version} · ${time(sample.at)}`), node('p', `账号：${sample.owner}`), node('pre', sample.stack || '未提供可上报的源码位置')); $('error-details').append(item); }
  $('error-dialog').showModal();
}
$('close-error').addEventListener('click', () => $('error-dialog').close());
$('resolve-error').addEventListener('click', async () => { $('resolve-error').disabled = true; try { await api('/errors/' + state.fingerprint, { method: 'PATCH', body: { resolved: !state.resolved } }); $('error-dialog').close(); await load(); } catch (e) { showError(e); } finally { $('resolve-error').disabled = false; } });
const groups = [
  ['DeepSeek 联网搜索', [['searchEnabled', '统一启用联网搜索', 'boolean'], ['deepseekSearchApiKey', 'DeepSeek 搜索 API Key（仅服务器保存）', 'secret'], ['searchResultCount', '单次搜索最多结果数（1–50）', 'number']]],
  ['公告推送与错误同步', [['pushEnabled', '启用公告推送', 'boolean'], ['errorSyncEnabled', '同步 App 报错', 'boolean'], ['apnsEnv', 'APNs 环境', 'select']]],
  ['服务端 RAM 凭据', [['accessKeyId', 'AccessKey ID', 'secret'], ['accessKeySecret', 'AccessKey Secret', 'secret']]],
  ['Android 应用', [['androidAppKey', 'AppKey', 'text'], ['androidAppSecret', 'AppSecret', 'secret']]],
  ['iOS 应用', [['iosAppKey', 'AppKey', 'text'], ['iosAppSecret', 'AppSecret', 'secret']]],
  ['小米与华为', [['xiaomiAppId', '小米 AppID', 'text'], ['xiaomiAppKey', '小米 AppKey', 'secret'], ['xiaomiChannel', '小米通知渠道 ID', 'text'], ['huaweiAppId', '华为 AppID', 'text'], ['huaweiCategory', '华为消息分类', 'text'], ['honorAppId', '荣耀 AppID', 'text']]],
  ['其他安卓厂商', [['oppoAppKey', 'OPPO AppKey', 'secret'], ['oppoAppSecret', 'OPPO AppSecret', 'secret'], ['vivoAppId', 'vivo AppID', 'text'], ['vivoAppKey', 'vivo AppKey', 'secret'], ['meizuAppId', '魅族 AppID', 'text'], ['meizuAppKey', '魅族 AppKey', 'secret']]],
];
function renderTrendSources(config) {
  const providers = config.trendProviders || {};
  const panel = node('section', null, { class: 'panel' });
  panel.append(node('h2', '创作工作台热点源'), node('p', '选择预设榜单，或填写兼容 Easel v1 JSON 的 HTTPS 接口。', {class:'muted'}));
  const rows = node('div', null, {id:'trend-source-rows'});
  const add = node('button', '添加热点源', {type:'button', class:'secondary'});
  const sync = () => { add.disabled = !config.editable || rows.children.length >= (config.maxTrendSources ?? 8); };
  function append(source) {
    const fieldset = node('fieldset', null, {class:'trend-source', 'data-source-id':source.id});
    fieldset.disabled = !config.editable;
    const grid = node('div', null, {class:'config-grid'});
    const field = (key, title, type, value, limit) => {
      const control = node('input', null, {type, 'data-field':key, maxlength:limit, autocomplete:'off'});
      control.value = value;
      control.required = type !== 'password';
      const label = node('label'); label.append(node('span',title), control); grid.append(label);
      return control;
    };
    const label = field('label','来源名称','text',source.label,80);
    const format = node('select',null,{'data-field':'format'});
    format.append(node('option','自定义 HTTPS（Easel v1）',{value:'easel-v1'}));
    for (const [key,provider] of Object.entries(providers)) format.append(node('option',provider.label,{value:key}));
    format.value = source.format || 'easel-v1';
    const formatLabel = node('label'); formatLabel.append(node('span','来源类型'),format); grid.append(formatLabel);
    const url = field('url','采集接口 URL','url',source.url,2048);
    url.placeholder = 'https://collector.example.com/trends';
    const token = field('token','访问令牌（可选）','password','',1024);
    token.placeholder = source.hasToken ? '已配置，留空保留' : '需要 Bearer 鉴权时填写';
    const checkbox = (key, title, checked) => {
      const label = node('label', null, {class:'check'}), control = node('input', null, {type:'checkbox', 'data-field':key});
      control.checked = checked; label.append(control,node('span',title)); return label;
    };
    const actions = node('div', null, {class:'trend-source-actions'});
    actions.append(checkbox('enabled','启用',source.enabled));
    const clear = source.hasToken ? checkbox('clearToken','清除令牌',false) : null;
    if (clear) actions.append(clear);
    let previousProvider = providers[format.value];
    let customUrl = previousProvider ? '' : source.url;
    const updateFormat = () => {
      const provider = providers[format.value];
      const builtIn = Boolean(provider);
      if (!previousProvider && builtIn) customUrl = url.value;
      if (provider && (!label.value.trim() || label.value === previousProvider?.label)) label.value = provider.label;
      url.value = provider?.url ?? customUrl;
      previousProvider = provider;
      url.parentElement.hidden = token.parentElement.hidden = builtIn;
      url.required = !builtIn;
      if (clear) clear.hidden = builtIn;
    };
    format.addEventListener('change', updateFormat);
    updateFormat();
    const remove = node('button','移除',{type:'button',class:'quiet'});
    remove.addEventListener('click',() => { fieldset.remove(); state.dirty = true; sync(); });
    actions.append(remove); fieldset.append(grid,actions); rows.append(fieldset); sync();
    return fieldset;
  }
  for (const source of config.values.trendSources || []) append(source);
  rows.addEventListener('input',() => { state.dirty = true; });
  add.addEventListener('click',() => {
    if (add.disabled) return;
    const row = append({id:crypto.randomUUID(),label:'',url:'',enabled:true});
    state.dirty = true;
    row.querySelector('[data-field=label]').focus();
  });
  sync(); panel.append(rows,add); return panel;
}

function readTrendSources() {
  return [...$('trend-source-rows').children].map(row => {
    const field = name => row.querySelector('[data-field=' + name + ']');
    const token = field('token').value.trim();
    const format = field('format').value;
    return {id:row.dataset.sourceId,label:field('label').value.trim(),url:field('url').value.trim(),enabled:field('enabled').checked,format,
      ...(format !== 'easel-v1' ? {} : field('clearToken')?.checked ? {token:null} : token ? {token} : {})};
  });
}

function renderConfig(config) {
  state.config = config; state.dirty = false; $('config-fields').replaceChildren();
  $('config-fields').append(renderTrendSources(config));
  for (const [title, fields] of groups) { const panel = node('section', null, { class: 'panel' }); panel.append(node('h2', title)); const grid = node('div', null, { class: 'config-grid' });
    for (const [key, title, type] of fields) { const label = node('label', null, { class: type === 'boolean' ? 'check' : '' }); const control = node(type === 'select' ? 'select' : 'input', null, { name: key, 'data-type': type });
      if (type === 'boolean') { control.type = 'checkbox'; control.checked = Boolean(config.values[key]); }
      else if (type === 'select') { control.append(node('option', '生产环境', { value: 'PRODUCT' }), node('option', '开发环境', { value: 'DEV' })); control.value = config.values[key] || 'PRODUCT'; }
      else { control.type = type === 'secret' ? 'password' : type === 'number' ? 'number' : 'text'; control.autocomplete = 'off'; control.value = type === 'secret' ? '' : config.values[key] || ''; control.placeholder = type === 'secret' ? config.secrets[key] ? '已配置，留空保留原值' : '尚未配置' : ''; control.maxLength = key === 'deepseekSearchApiKey' ? 1024 : 256; if(type === 'number'){control.min='1';control.max='50';control.step='1';control.required=true;} }
      control.disabled = !config.editable; control.addEventListener('input', () => { state.dirty = true; });
      if (type === 'boolean') label.append(control, node('span', title)); else label.append(node('span', title), control); grid.append(label);
      if (type === 'secret' && config.secrets[key]) { const clear = node('label', null, { class: 'check' }); const checkbox = node('input', null, { type: 'checkbox', 'data-clear': key }); checkbox.disabled = !config.editable; checkbox.addEventListener('change', () => { state.dirty = true; }); clear.append(checkbox, node('span', `清除${title}`)); label.append(clear); }
    } panel.append(grid); $('config-fields').append(panel);
  }
  const note = node('p', '联网搜索固定使用 DeepSeek 官方 Search / Fetch API；搜索密钥不会下发给 App，App 仅获得短期搜索授权。SDK AppSecret 只在登录后的 App 初始化推送时下发；RAM AccessKey 始终留在服务器。厂商通道的 AppID、证书和权限仍需在 EMAS 控制台配置；修改厂商客户端参数后需要重新打包 App。', { class: 'muted' }); $('config-fields').append(note);
  $('config-form').querySelector('[type=submit]').disabled = !config.editable;
  $('config-hint').textContent = config.editable ? '敏感字段留空保留原值；所有配置在服务端加密保存。' : '只读：请在服务端配置 ADMIN_CONFIG_ENCRYPTION_KEY 后重启服务。';
}
$('config-form').addEventListener('submit', async e => {
  e.preventDefault(); const config = state.config; if (!config) return;
  const values = {}, clearSecrets = []; for (const control of $('config-form').querySelectorAll('[name]')) { const type = control.dataset.type; if (type === 'secret' && !control.value) continue; values[control.name] = type === 'boolean' ? control.checked : type === 'number' ? Number(control.value) : control.value; }
  values.trendSources = readTrendSources();
  for (const control of $('config-form').querySelectorAll('[data-clear]:checked')) clearSecrets.push(control.dataset.clear);
  if (clearSecrets.length && !confirm('这次保存会清除选中的服务凭据，相关服务可能停止。是否保存？')) return;
  const authEpoch=state.authEpoch,epoch=state.epoch;
  const submit = $('config-form').querySelector('[type=submit]'); submit.disabled = true;
  try { const saved = await api('/config', { method: 'PUT', body: { revision: config.revision, values, clearSecrets } }); if(authEpoch!==state.authEpoch||epoch!==state.epoch||state.page!=='config')return; renderConfig(saved); notify(saved.applied ? '配置已保存并应用。' : '配置已保存，但推送服务未能启动，请核对参数。', !saved.applied); }
  catch (error) { showError(error); }
  finally { if(authEpoch===state.authEpoch)submit.disabled = !state.config?.editable; }
});
void api('/session').then(enter).catch(error => { loginScreen(); if (!error.message.includes('登录已过期')) $('login-error').textContent = error.message; });
setInterval(() => { if (!document.hidden && state.user && !state.loading && !honeypotStarting && ['overview', 'honeypot'].includes(state.page)) void load().catch(showError); }, 15000);
