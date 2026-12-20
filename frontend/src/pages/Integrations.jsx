import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Globe, Camera as Instagram, MessageCircle } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { simulateInstagram, simulateWhatsApp } from "../api/integrations";
import { getErrorMessage } from "../api/client";
import PageHeader from "../components/ui/PageHeader";
import Field from "../components/ui/Field";
import Badge from "../components/ui/Badge";

export default function Integrations() {
  const { user } = useAuth();
  const enquiryUrl = useMemo(() => {
    if (!user?.publicId) return "";
    return `${window.location.origin}/enquire/${user.publicId}`;
  }, [user]);

  const [whatsapp, setWhatsapp] = useState({
    name: "",
    phone: "",
    content: "",
  });
  const [instagram, setInstagram] = useState({
    name: "",
    instagramHandle: "",
    content: "",
  });
  const [sendingWa, setSendingWa] = useState(false);
  const [sendingIg, setSendingIg] = useState(false);

  const copyUrl = async () => {
    if (!enquiryUrl) return;
    await navigator.clipboard.writeText(enquiryUrl);
    toast.success("Enquiry URL copied");
  };

  const submitWhatsApp = async (e) => {
    e.preventDefault();
    if (
      !whatsapp.name.trim() ||
      !whatsapp.phone.trim() ||
      !whatsapp.content.trim()
    ) {
      toast.error("Name, phone and message are required");
      return;
    }
    setSendingWa(true);
    try {
      const res = await simulateWhatsApp({
        name: whatsapp.name.trim(),
        phone: whatsapp.phone.trim(),
        content: whatsapp.content.trim(),
        externalMessageId: crypto.randomUUID(),
      });
      toast.success(res.data.message);
      setWhatsapp({ name: whatsapp.name, phone: whatsapp.phone, content: "" });
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to process WhatsApp event"));
    } finally {
      setSendingWa(false);
    }
  };

  const submitInstagram = async (e) => {
    e.preventDefault();
    if (
      !instagram.name.trim() ||
      !instagram.instagramHandle.trim() ||
      !instagram.content.trim()
    ) {
      toast.error("Name, handle and message are required");
      return;
    }
    setSendingIg(true);
    try {
      const res = await simulateInstagram({
        name: instagram.name.trim(),
        instagramHandle: instagram.instagramHandle.trim(),
        content: instagram.content.trim(),
        externalMessageId: crypto.randomUUID(),
      });
      toast.success(res.data.message);
      setInstagram({
        name: instagram.name,
        instagramHandle: instagram.instagramHandle,
        content: "",
      });
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to process Instagram event"));
    } finally {
      setSendingIg(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Integrations"
        description="Share a public enquiry form and use simulators to ingest WhatsApp or Instagram events."
      />

      <section className="border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid size-11 place-items-center rounded-xl bg-sage text-emerald">
            <Globe size={22} />
          </span>
          <h2 className="text-base font-semibold">Website enquiry URL</h2>
          <Badge>Live enquiry form</Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Visitors submit a real enquiry through this public page. LeadFlow
          creates or updates the customer and opens a website conversation.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={enquiryUrl}
            className="flex-1 border border-line bg-offwhite px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={copyUrl}
            className="bg-emerald px-4 py-2 text-sm text-white"
          >
            Copy URL
          </button>
          <a
            href={enquiryUrl}
            target="_blank"
            rel="noreferrer"
            className="border border-line px-4 py-2 text-center text-sm"
          >
            Open form
          </a>
        </div>
        <p className="mt-2 text-xs text-muted">Public ID: {user?.publicId}</p>
      </section>

      <h2 className="mt-8 text-lg font-semibold">Developer testing</h2>
      <p className="mt-1 text-sm text-muted">
        These simulators demonstrate ingestion without connecting live social
        accounts.
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="border border-line bg-white p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid size-11 place-items-center rounded-xl bg-sage text-emerald">
              <MessageCircle size={22} />
            </span>
            <h2 className="text-base font-semibold">WhatsApp simulator</h2>
            <Badge tone="simulated">Simulated</Badge>
          </div>
          <p className="mt-2 text-sm text-muted">
            This does not connect to WhatsApp. It records an incoming event as
            if a webhook had arrived, using a unique external message ID.
          </p>
          <form onSubmit={submitWhatsApp} className="mt-4 space-y-3">
            <Field
              label="Customer name"
              value={whatsapp.name}
              onChange={(e) =>
                setWhatsapp((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
            <Field
              label="Phone"
              value={whatsapp.phone}
              onChange={(e) =>
                setWhatsapp((prev) => ({ ...prev, phone: e.target.value }))
              }
              required
              hint="7–15 digits, optional leading +"
            />
            <Field
              label="Message"
              as="textarea"
              value={whatsapp.content}
              onChange={(e) =>
                setWhatsapp((prev) => ({ ...prev, content: e.target.value }))
              }
              maxLength={5000}
              required
            />
            <button
              type="submit"
              disabled={sendingWa}
              className="bg-emerald px-4 py-2 text-sm text-white disabled:opacity-60"
            >
              {sendingWa ? "Sending..." : "Simulate WhatsApp message"}
            </button>
          </form>
        </section>

        <section className="border border-line bg-white p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid size-11 place-items-center rounded-xl bg-sage text-emerald">
              <Instagram size={22} />
            </span>
            <h2 className="text-base font-semibold">Instagram simulator</h2>
            <Badge tone="simulated">Simulated</Badge>
          </div>
          <p className="mt-2 text-sm text-muted">
            This does not connect to Instagram. Incoming events are stored in
            LeadFlow and appear in the inbox as simulated messages.
          </p>
          <form onSubmit={submitInstagram} className="mt-4 space-y-3">
            <Field
              label="Customer name"
              value={instagram.name}
              onChange={(e) =>
                setInstagram((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
            <Field
              label="Instagram handle"
              value={instagram.instagramHandle}
              onChange={(e) =>
                setInstagram((prev) => ({
                  ...prev,
                  instagramHandle: e.target.value,
                }))
              }
              required
            />
            <Field
              label="Message"
              as="textarea"
              value={instagram.content}
              onChange={(e) =>
                setInstagram((prev) => ({ ...prev, content: e.target.value }))
              }
              maxLength={5000}
              required
            />
            <button
              type="submit"
              disabled={sendingIg}
              className="bg-emerald px-4 py-2 text-sm text-white disabled:opacity-60"
            >
              {sendingIg ? "Sending..." : "Simulate Instagram message"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
