"use client";
import { feedback } from "./sound-provider";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, CheckCircle, Send } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";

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
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot check: If the 'website' field is filled, it's likely a bot
    if (formData.website) {
      console.warn("Honeypot filled. Bot detected.");
      // Pretend it succeeded to not alert the bot
      setIsSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "", website: "" });
      return;
    }

    setIsSubmitting(true);
    setIsSuccess(false);

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (response.ok) {
        feedback("success");
        setIsSuccess(true);
        setFormData({ name: "", email: "", subject: "", message: "", website: "" });
      } else {
        throw new Error(data.message || "Failed to send message");
      }
    } catch (error) {
      feedback("error");
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      });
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
        <div className="text-sm space-y-4" role="status">
          <p className="flex gap-2 items-center">
            <CheckCircle size={16} />
            Thanks for writing. Your message is on its way.
          </p>
          <button className="underline" onClick={() => setIsSuccess(false)}>
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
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
            <Input id="subject" value={formData.subject} onChange={handleChange} />
          </label>
          <label>
            Message <span className="float-right">{formData.message.length}/500</span>
            <Textarea
              id="message"
              rows={5}
              value={formData.message}
              onChange={handleChange}
              required
              maxLength={500}
            />
          </label>
          <button disabled={isSubmitting} type="submit">
            <Send size={14} />
            {isSubmitting ? "Sending…" : "Send message"}
          </button>
        </form>
      )}
    </section>
  );
}
