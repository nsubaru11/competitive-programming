#include <bits/stdc++.h>

using namespace std;

void setup_io() {
	ios::sync_with_stdio(false);
	cin.tie(nullptr);
	cout << setprecision(numeric_limits<long double>::max_digits10);
}

int main() {
	setup_io();
	int n;
	cin >> n;
	vector<int> a(n), deg(n), q(n);
	for (int i = 0; i < n; i++) {
		cin >> a[i];
		deg[--a[i]]++;
	}
	int len = 0;
	for (int i = 0; i < n; i++) {
		if (deg[i] == 0) q[len++] = i;
	}
	for (int h = 0; h < len; h++) {
		int v = a[q[h]];
		if (--deg[v] == 0) q[len++] = v;
	}
	cout << n - len << '\n';
	return 0;
}
