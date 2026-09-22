import { Auth } from 'types/auth';
import { Header } from 'types/header';

export interface Request {
  id?: string;
  name?: string;
  method: string;
  url: string;
  auth?: Auth;
  headers?: Header[];
  body?: string;
  contentType?: string;
}
