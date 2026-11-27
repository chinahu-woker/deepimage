/// One entrance per app process. A resumed session or a later logout does not re-arm it.
class StudioFirstOpen {
  static bool _available = false;

  static void prepare() => _available = true;

  static bool take() {
    final first = _available;
    _available = false;
    return first;
  }
}
