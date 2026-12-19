// An error whose message is safe to show to the user. `field` names the form
// field it belongs to, when there is one.
export class HttpError extends Error {
  constructor(status, message, field) {
    super(message);
    this.status = status;
    this.field = field;
  }
}
