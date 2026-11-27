import 'package:dsh_app/newapi/payment.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/managed_search_state.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('EPay signed checkout preserves signature and correctly escapes Chinese, plus and ampersand', () {
    final url = newApiCheckout({
      'message': 'success',
      'url': 'https://pay.example/submit.php?version=1',
      'data': {'pid': '7', 'type': 'alipay', 'money': '10.00', 'name': '充值 & 订阅', 'sign': 'a+b/c='},
    })!;
    expect(url.queryParameters, {
      'version': '1',
      'pid': '7',
      'type': 'alipay',
      'money': '10.00',
      'name': '充值 & 订阅',
      'sign': 'a+b/c=',
    });
  });
  test('hosted checkout, wallet handoff and invalid URLs', () {
    expect(
      newApiCheckout({
        'data': {'checkout_url': 'https://checkout.example/pay'},
      })?.host,
      'checkout.example',
    );
    expect(newApiCheckout({'checkout_url': 'https://checkout.example/pay#session'})?.fragment, 'session');
    expect(newApiCheckout({'pay_link': 'alipays://platformapi/startapp?appId=20000067'})?.scheme, 'alipays');
    expect(newApiCheckout({'pay_link': 'weixin://wap/pay?prepayid=fixture'})?.scheme, 'weixin');
    for (final value in [
      'http://unsafe.example',
      'javascript:alert(1)',
      'https://user:password@pay.example',
      'file:///private',
      'weixin://untrusted/other',
    ]) {
      expect(newApiCheckout({'url': value}), isNull);
    }
    expect(newApiCheckout({'success': false, 'url': 'https://pay.example'}), isNull);
  });
  test('managed search accepts only the relay-owned endpoint and bounded count', () {
    final endpoint = '${Uri.parse(AppInfo.remoteConsole).origin}/api/v1/mobile/web';
    expect(
      ManagedSearchConfig.parse({'enabled': true, 'baseURL': endpoint, 'token': 'scoped-fixture', 'count': 5}).enabled,
      true,
    );
    expect(ManagedSearchConfig.parse({'enabled': false, 'count': 10}).token, isNull);
    expect(
      () => ManagedSearchConfig.parse({
        'enabled': true,
        'baseURL': 'https://evil.example',
        'token': 'fixture',
        'count': 5,
      }),
      throwsFormatException,
    );
    expect(
      () => ManagedSearchConfig.parse({'enabled': true, 'baseURL': endpoint, 'token': '', 'count': 5}),
      throwsFormatException,
    );
    expect(() => ManagedSearchConfig.parse({'enabled': false, 'count': 0}), throwsFormatException);
  });
}
