import assert from "node:assert/strict";
import test from "node:test";
import nodemailer from "nodemailer";
import { contactEmails, contactSchema, deliverContact } from "../lib/mail/contact.ts";

const from = "portfolio@example.com";
const note = contactSchema.parse({
  name: "Maya & Co",
  email: "maya+work@example.com",
  subject: 'A "test" <title>',
  message: 'Hello\n<img src="bad"> & more',
});

test("rejects invalid contact fields and header injection", () => {
  for (const bad of [
    { email: "a@example.com,b@example.com" },
    { name: "A\r\nBcc: x@example.com" },
    { subject: "a\nb" },
    { message: "  " },
    { message: "x".repeat(501) },
  ]) {
    assert.equal(contactSchema.safeParse({ ...note, ...bad }).success, false);
  }
  assert.equal(contactSchema.parse({ ...note, subject: undefined }).subject, "");
});

test("owner can reply and visitor receives no submitted text", () => {
  const { owner, receipt } = contactEmails(note, from);
  assert.equal(owner.replyTo.address, note.email);
  assert.match(owner.html, /Maya &amp; Co/);
  assert.match(owner.html, /&quot;test&quot; &lt;title&gt;/);
  assert.match(owner.html, /Hello<br>&lt;img/);
  assert.match(owner.html, /mailto:maya%2Bwork@example.com/);
  assert.ok(owner.text.includes(note.message));
  assert.equal(receipt.to, note.email);
  assert.equal(receipt.replyTo, owner.to);
  assert.doesNotMatch(receipt.html + receipt.text, /Maya|Hello|&lt;title/);
});

test("both emails include HTML, plain text and the three embedded images", async () => {
  const transport = nodemailer.createTransport({
    streamTransport: true,
    buffer: true,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  const messages = [];
  const result = await deliverContact(note, from, async (mail) => {
    const info = await transport.sendMail(mail);
    messages.push(info.message.toString());
  });
  assert.equal(result.confirmed, true);
  assert.equal(messages.length, 2);
  for (const mime of messages) {
    assert.match(mime, /Content-Type: text\/plain/);
    assert.match(mime, /Content-Type: text\/html/);
    for (const id of ["lake", "mark", "portrait"])
      assert.ok(mime.includes("Content-ID: <" + id + "@zuhaib>"));
  }
});

test("owner delivery failure stops the receipt, receipt failure preserves success", async () => {
  let calls = 0;
  await assert.rejects(
    deliverContact(note, from, async () => {
      calls++;
      throw new Error("offline");
    }),
    /offline/,
  );
  assert.equal(calls, 1);
  assert.deepEqual(
    await deliverContact(note, from, async (mail) => {
      if (mail.to === note.email) throw new Error("receipt blocked");
    }),
    { confirmed: false },
  );
});
