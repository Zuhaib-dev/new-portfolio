"use client";
import { feedback } from "./sound-provider";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, CheckCircle, Send } from "lucide-react";
import { useState } from "react";

export default function Contact({ standalone = false }: { standalone?: boolean }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // Honeypot field
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;
    setError("");
    if (!formData.name.trim() || !formData.message.trim()) {
      setError("Please enter your name and a message.");
      return;
    }
    if (!navigator.onLine) {
      setError("You’re offline. Your draft is still here. Reconnect to send it.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json().catch(() => null);

      if (response.ok && data?.message) {
        feedback("success");
        setIsSuccess(true);
        setFormData({ name: "", email: "", subject: "", message: "", website: "" });
      } else {
        feedback("error");
        setError(
          data?.message || "I couldn’t receive your message. Try again or use the email link.",
        );
      }
    } catch {
      feedback("error");
      setError("Couldn’t confirm delivery. Your draft is still here. Check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const Heading = standalone ? "h1" : "h2";
  return (
    <section id="contact" className="chapter">
      <Heading>Get in touch</Heading>
      <div className="contact-links">
        <a href="mailto:zuhaibrashid01@gmail.com">
          <Mail size={15} />
          zuhaibrashid01@gmail.com
        </a>
        <a href="tel:+916006414088">
          <Phone size={15} />
          +91 6006414088
        </a>
      </div>
      {isSuccess ? (
        <div className="contact-success" role="status">
          <p className="flex gap-2 items-center">
            <CheckCircle size={16} />
            Thanks for writing. I usually reply within 24 hours.
          </p>
          <button className="underline" onClick={() => setIsSuccess(false)}>
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
          <fieldset disabled={isSubmitting}>
            <input
              type="text"
              id="website"
              value={formData.website}
              onChange={handleChange}
              className="hidden"
              autoComplete="off"
              tabIndex={-1}
              aria-hidden
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                Name
                <Input
                  id="name"
                  maxLength={80}
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                />
              </label>
              <label>
                Email
                <Input
                  id="email"
                  maxLength={254}
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                />
              </label>
            </div>
            <label>
              Subject <span>(optional)</span>
              <Input
                id="subject"
                maxLength={150}
                value={formData.subject}
                onChange={handleChange}
              />
            </label>
            <label>
              Message <span className="float-right">{formData.message.length}/500</span>
              <Textarea
                id="message"
                rows={4}
                value={formData.message}
                onChange={handleChange}
                required
                maxLength={500}
              />
            </label>
          </fieldset>
          {error && (
            <p className="contact-error" role="alert">
              {error}
            </p>
          )}
          <div className="contact-send">
            <span>I usually reply within 24 hours.</span>
            <button disabled={isSubmitting} type="submit">
              <Send size={14} />
              {isSubmitting ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
