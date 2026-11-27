#!/usr/bin/env python3
"""Hourly expiry supplements OSS's asynchronous lifecycle execution.

Only Langfuse events/ and media/ copies expire; verified archives and App gallery
objects are outside the deletion scope. Enable after the initial verified backup.
"""
import datetime
import json
import sys

sys.path.insert(0, '/usr/local/libexec/newapi-observability')
from legacy_common import S, B


def main():
    cutoff = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=72)
    deleted = 0
    expired = []
    for prefix in ('events/', 'media/'):
        for page in S.get_paginator('list_objects_v2').paginate(Bucket=B, Prefix=prefix, PaginationConfig={'PageSize': 1000}):
            expired.extend({'Key': obj['Key']} for obj in page.get('Contents', []) if obj['LastModified'] < cutoff)
    # List first so deleting cannot affect a provider's pagination cursor.
    for start in range(0, len(expired), 1000):
        batch = expired[start:start + 1000]
        reply = S.delete_objects(Bucket=B, Delete={'Objects': batch, 'Quiet': True})
        if reply.get('Errors'):
            raise RuntimeError('OSS deletion failed')
        deleted += len(batch)
    print(json.dumps({'expiredObjects': deleted, 'retentionHours': 72}))


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print(json.dumps({'failed': True, 'errorType': type(error).__name__}))
        sys.exit(1)
