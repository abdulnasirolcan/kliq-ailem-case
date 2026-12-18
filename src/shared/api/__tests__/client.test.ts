const loadClient = () => {
  let client: typeof import('../client') | undefined;
  jest.isolateModules(() => {
    client = jest.requireActual<typeof import('../client')>('../client');
  });
  return client!;
};

afterEach(() => {
  delete process.env.EXPO_PUBLIC_API_URL;
});

it('ortam değişkeni yoksa çözülmeyen yer tutucu adresi kullanır', () => {
  const { apiClient, DEFAULT_API_URL } = loadClient();
  expect(apiClient.defaults.baseURL).toBe(DEFAULT_API_URL);
  expect(DEFAULT_API_URL).toMatch(/\.invalid\//);
});

it('adresi EXPO_PUBLIC_API_URL ortam değişkeninden alır', () => {
  process.env.EXPO_PUBLIC_API_URL = 'https://api.example.com/v1';
  expect(loadClient().apiClient.defaults.baseURL).toBe('https://api.example.com/v1');
});
