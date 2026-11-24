-- Single-instance authorization state, versioned independently of New API.
CREATE TABLE IF NOT EXISTS deepoperation_remote_state (
  id integer PRIMARY KEY CHECK (id = 1),
  state jsonb NOT NULL
);
INSERT INTO deepoperation_remote_state(id, state)
VALUES (1, '{"version":1,"devices":{},"tokens":{},"pairs":{},"grants":[]}')
ON CONFLICT DO NOTHING;
