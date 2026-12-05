-- Only the Seed Audio model takes the native path. Existing speech providers
-- continue through the capture gateway configured on this location.
if ngx.req.get_method() ~= "POST" then return end
ngx.req.read_body()
local raw = ngx.req.get_body_data()
if not raw then return end
local json = package.loaded["deepoperation.seed_audio.json"]
if not json then
    local loaded, module = pcall(require, "cjson")
    if not loaded then
        module = assert(package.loadlib("/usr/lib/x86_64-linux-gnu/lua/5.1/cjson.so", "luaopen_cjson"))()
    end
    json = module
    package.loaded["deepoperation.seed_audio.json"] = json
end
local ok, input = pcall(json.decode, raw)
if not ok or type(input) ~= "table" or input.model ~= "doubao-seed-audio-1-5-261128" then return end
local function fail(status, message)
    ngx.status = status
    ngx.header.content_type = "application/json; charset=utf-8"
    ngx.say(json.encode({ error = { message = message } }))
    return ngx.exit(status)
end
if not ngx.var.http_authorization then return fail(401, "需要中转凭证。") end
if type(input.input) ~= "string" or not input.input:match("%S") then return fail(400, "请输入配音台词。") end
local fmt = input.response_format or "mp3"
local formats = {mp3="mp3", wav="wav", pcm="pcm", opus="ogg_opus"}
if not formats[fmt] then return fail(400, "该模型支持 MP3、WAV、PCM 和 Opus。") end
local voice = input.voice or "alloy"
local directions = {alloy="自然", echo="低沉", fable="温暖", onyx="沉稳", nova="清亮", shimmer="柔和"}
local content = {}
local direction = directions[voice]
if not direction then
    if type(voice) ~= "string" or not voice:match("^[%w_-]+$") then return fail(400, "音色 ID 无效。") end
    content[2] = {type="audio_url",role="reference_audio",audio_url={url="speaker://" .. voice}}
    direction = "使用@音频1的音色"
end
if input.instructions ~= nil then
    if type(input.instructions) ~= "string" then return fail(400, "音色描述无效。") end
    direction = direction .. "。" .. input.instructions
end
local prompt = "旁白（" .. direction .. "），只朗读以下台词：“" .. input.input .. "”。"
local _, chars = prompt:gsub("[^\128-\191]", "")
if chars > 10000 then return fail(400, "配音内容和音色描述合计超出方舟的 10000 字符限制。") end
content[1] = {type="text", text=prompt}
local body = {model=input.model, content=content, output_format=formats[fmt]}
if input.speed ~= nil then
    if type(input.speed) ~= "number" or input.speed < 0.5 or input.speed > 2 then return fail(400, "语速范围为 0.5 至 2。") end
    body.audio_config = {speech_rate=math.floor((input.speed-1)*100+0.5)}
end
local res = ngx.location.capture("/_deepoperation_seed_audio_submit", {method=ngx.HTTP_POST, body=json.encode(body)})
if not res or res.truncated then return fail(502, "中转未收到完整的方舟响应。") end
if res.status ~= 200 then
    ngx.status = res.status
    ngx.header.content_type = res.header["Content-Type"] or "application/json"
    ngx.print(res.body)
    return ngx.exit(res.status)
end
local valid, receipt = pcall(json.decode, res.body)
local audio = valid and type(receipt) == "table" and receipt.content and receipt.content.audios and receipt.content.audios[1]
local url = audio and audio.url
-- Only fetch Ark's signed Beijing TOS output, with no client credentials.
local host = type(url) == "string" and not url:find("[%s%c#]") and url:match("^https://([a-z0-9-]+%.tos%-cn%-beijing%.volces%.com)/")
if not host then return fail(502, "方舟未返回可下载的音频地址。") end
ngx.var.seed_audio_url = url
ngx.var.seed_audio_host = host
ngx.var.seed_audio_mime = ({mp3="audio/mpeg",wav="audio/wav",pcm="application/octet-stream",opus="audio/ogg"})[fmt]
return ngx.exec("@deepoperation_seed_audio_file")
