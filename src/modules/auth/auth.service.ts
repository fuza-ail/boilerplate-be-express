export class AuthService {
  static async register(email: string, password: string) {
    console.log(email, password);
    return { id: 'tmp', email };
  }

  static async login(email: string, password: string) {
    console.log(email, password);
    return { token: 'dummy-token', user: { id: 'tmp', email } };
  }
}
