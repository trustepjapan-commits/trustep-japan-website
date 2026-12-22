#!/bin/bash
# 本番復旧の見張り（手元と外部の両方で見る）
# 使い方: bash tools/watch-recovery.sh [間隔秒] [最大回数]
INT=${1:-300}
MAX=${2:-36}
URL="https://trustep-japan.co.jp/"

echo "見張り開始 $(date '+%H:%M:%S')：${INT}秒おきに最大${MAX}回"

for i in $(seq 1 "$MAX"); do
  code=$(curl -s -o /dev/null -w "%{http_code}" -m 10 "$URL" 2>/dev/null)
  if [ "$code" != "000" ]; then
    echo "=== 復旧しました $(date '+%H:%M:%S')：手元から HTTP $code ==="
    exit 0
  fi

  # 30分に1回、外部からも確かめる（手元の回線のせいではないかの確認）
  if [ $((i % 6)) -eq 0 ]; then
    rid=$(curl -s -m 20 -H "Accept: application/json" \
      "https://check-host.net/check-http?host=https%3A%2F%2Ftrustep-japan.co.jp%2F&max_nodes=6" \
      | sed -n 's/.*"request_id":"\([^"]*\)".*/\1/p')
    if [ -n "$rid" ]; then
      sleep 15
      ok=$(curl -s -m 20 -H "Accept: application/json" \
        "https://check-host.net/check-result/$rid" | grep -o '\[1,' | wc -l | tr -d ' ')
      echo "$(date '+%H:%M:%S')  手元:$code  外部でつながった地点:$ok"
      if [ "${ok:-0}" -gt 0 ]; then
        echo "=== 外部からは復旧しています $(date '+%H:%M:%S')：手元の回線側を疑ってください ==="
        exit 0
      fi
      continue
    fi
  fi

  echo "$(date '+%H:%M:%S')  まだ落ちています（$i/$MAX）"
  sleep "$INT"
done

echo "=== 見張りの回数を使い切りました $(date '+%H:%M:%S')：まだ復旧していません ==="
