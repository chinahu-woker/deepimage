/// New API returns either a hosted checkout URL or an EPay URL + signed fields.
/// Only the server constructs/signs orders; no merchant secret enters the App.
Uri? newApiCheckout(Object? raw) {
  if (raw is! Map || raw['success'] == false || raw['message'] == 'error') return null;
  Map data = raw;
  for (var depth = 0; depth < 3; depth++) {
    final link = data['url'] ?? data['pay_link'] ?? data['checkout_url'] ?? data['h5_url'] ?? data['mweb_url'];
    if (link is String) {
      var uri = Uri.tryParse(link.trim());
      if (uri == null || uri.userInfo.isNotEmpty) return null;
      if (uri.scheme == 'https' && uri.host.isNotEmpty) {
        final params = data['data'];
        if (data['url'] != null && params is Map && params.containsKey('sign')) {
          final fields = <String, String>{};
          for (final entry in params.entries) {
            if (entry.key is! String || entry.value is! String && entry.value is! num) return null;
            fields[entry.key as String] = '${entry.value}';
          }
          uri = uri.replace(queryParameters: {...uri.queryParameters, ...fields});
        }
        return uri;
      }
      if (uri.scheme == 'alipays' && uri.host == 'platformapi' && uri.path == '/startapp') return uri;
      if (uri.scheme == 'weixin' && uri.host == 'wap' && uri.path == '/pay') return uri;
      return null;
    }
    if (data['data'] is! Map) return null;
    data = data['data'] as Map;
  }
  return null;
}
