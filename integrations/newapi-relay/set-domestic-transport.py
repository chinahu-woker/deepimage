#!/usr/bin/env python3
"""Hot-update domestic chat channels without restarting the task executors."""
import json
import pathlib
import subprocess
import time
import uuid


def sql(query):
    result = subprocess.run(
        ['docker', 'exec', '-i', 'postgres', 'sh', '-c',
         'psql -X -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d new-api -At'],
        input=query, text=True, capture_output=True, check=False,
    )
    if result.returncode:
        raise RuntimeError(result.stderr[:500])
    return result.stdout


def literal(value):
    return "'" + value.replace("'", "''") + "'"


def main():
    rows = [json.loads(line) for line in sql(
        "SELECT json_build_object('id',id,'name',name,'type',type,'setting',setting) "
        "FROM channels WHERE id IN(1,24) ORDER BY id;"
    ).splitlines()]
    if [(row['id'], row['type']) for row in rows] != [(1, 43), (24, 17)]:
        raise RuntimeError('Expected DeepSeek and Alibaba chat channels were not found')
    root = pathlib.Path('/opt/deepoperation-relay-transport') / time.strftime('%Y%m%d-%H%M%S')
    root.mkdir(parents=True, mode=0o700)
    (root / 'channels-before.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2))
    updates = []
    for row in rows:
        settings = json.loads(row['setting'] or '{}')
        settings.update(http_protocol='http1', http2_connection_shards=1)
        previous = 'NULL' if row['setting'] is None else literal(row['setting'])
        updates.append(
            'DO $$ DECLARE changed integer; BEGIN UPDATE channels SET setting='
            + literal(json.dumps(settings, separators=(',', ':')))
            + ' WHERE id=' + str(row['id']) + ' AND setting IS NOT DISTINCT FROM ' + previous
            + '; GET DIAGNOSTICS changed = ROW_COUNT; IF changed <> 1 THEN '
            + "RAISE EXCEPTION 'Channel changed concurrently'; END IF; END $$;"
        )
    marker = 'systask_transport_' + uuid.uuid4().hex
    payload = literal(json.dumps({'node': 'domestic-transport-hotfix'}))
    sql('BEGIN;\n' + '\n'.join(updates)
        + '\nINSERT INTO system_tasks(task_id,type,status,payload,created_at,updated_at) VALUES('
        + literal(marker) + ",'sync_channels','pending'," + payload
        + ',extract(epoch from now())::bigint,extract(epoch from now())::bigint);\nCOMMIT;')
    (root / 'applied-task.txt').write_text(marker)
    print(json.dumps({'backup': str(root), 'task': marker, 'channels': [1, 24], 'protocol': 'http1'}))


if __name__ == '__main__':
    main()
