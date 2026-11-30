local key      = KEYS[1]
local blockKey = KEYS[2]
local limit    = tonumber(ARGV[1])
local window   = tonumber(ARGV[2])
local member   = ARGV[3]
local blockFor = tonumber(ARGV[4])

local blocked = redis.call('PTTL', blockKey)
if blocked > 0 then
  return {0, 0, blocked, 1}
end

local t = redis.call('TIME')
local now = t[1] * 1000 + math.floor(t[2] / 1000)

redis.call('ZREMRANGEBYSCORE', key, 0, now - window)
local count = redis.call('ZCARD', key)

if count < limit then
  redis.call('ZADD', key, now, member)
  redis.call('PEXPIRE', key, window)
  return {1, limit - count - 1, 0, 0}
end

if blockFor > 0 then
  redis.call('SET', blockKey, 1, 'PX', blockFor)
  redis.call('DEL', key)
  return {0, 0, blockFor, 1}
end

local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
return {0, 0, tonumber(oldest[2]) + window - now, 0}
