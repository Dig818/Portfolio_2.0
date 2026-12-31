import "server-only";
import nodemailer from "nodemailer";
import { contactEmail } from "../../contact";

function settings() {
  const {SMTP_HOST:host,SMTP_USER:user,SMTP_PASSWORD:pass,CONTACT_FROM:from} = process.env;
  const port = Number(process.env.SMTP_PORT);
  if (!host || !user || !pass || !from || !Number.isInteger(port) || port < 1 || port > 65535) return null;
  return {host,port,from,auth:{user,pass}};
}

export function emailConfigured() {
  return Boolean(settings());
}

export async function notify(message:{name:string;email:string;topic:string;body:string}) {
  const config = settings();
  if (!config) return "disabled";
  const {from, ...options} = config;
  try {
    const mail = nodemailer.createTransport({
      ...options, secure: options.port === 465, requireTLS:true,
      connectionTimeout:6000, greetingTimeout:6000, socketTimeout:10000,
      disableFileAccess:true, disableUrlAccess:true,
    });
    const {accepted} = await mail.sendMail({
      from, to:contactEmail, replyTo:message.email,
      subject:"Portfolio / "+message.topic+" — "+message.name,
      text:message.name+" <"+message.email+">\n\n"+message.body,
    });
    return accepted.length ? "accepted" : "failed";
  } catch {
    // SMTP errors can include credentials or message content.
    return "failed";
  }
}
