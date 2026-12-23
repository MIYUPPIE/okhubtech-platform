"use client";

import { FormEvent, useRef, useState } from "react";
import { EMAIL, MAILTO, PHONE_DISPLAY, TEL } from "@/lib/contact";
import { postPhpApi } from "@/lib/php-api";

const formOptions = [
	{
		label: "Build something",
		value: "PARTNER",
		summary: "You have a system, product or deployment you want us to build.",
	},
	{
		label: "Join a programme",
		value: "ENROLL",
		summary: "Cohort places for individuals, teams, schools and campuses.",
	},
	{
		label: "Back a programme",
		value: "SUPPORT",
		summary: "Fund or sponsor scholarships, labs and community builds.",
	},
];

const LABEL = "block text-sm font-semibold text-[#0e0e0e] dark:text-white";
const FIELD =
	"mt-2 block min-h-11 w-full rounded-lg border border-[#d6d6d1] bg-white px-4 py-3 text-base text-[#0e0e0e] placeholder:text-black/45 transition-colors focus:border-[#0e0e0e] focus:outline-none focus:ring-1 focus:ring-[#0e0e0e] dark:border-white/15 dark:bg-[#141414] dark:text-white dark:placeholder:text-white/45 dark:focus:border-white dark:focus:ring-white";
const PILL = "inline-flex min-h-11 items-center rounded-full border px-5 py-2 text-base font-medium transition-colors";
const PILL_ON = "border-[#0e0e0e] bg-[#0e0e0e] text-white dark:border-white dark:bg-white dark:text-[#0b0b0b]";
const PILL_OFF =
	"border-[#d6d6d1] bg-white text-[#0e0e0e] hover:border-[#0e0e0e] dark:border-white/15 dark:bg-[#141414] dark:text-white dark:hover:border-white/60";

/**
 * The contact form. Visual layer only here: the field names, the honeypot,
 * the hidden type and the postPhpApi call are what the PHP API and
 * scripts/verify-api-integration.test.mjs depend on. Also used on /studio.
 */
const ContactSection = () => {
	const [activeType, setActiveType] = useState(formOptions[0]!.value);
	const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
	const [message, setMessage] = useState("");
	const formRef = useRef<HTMLFormElement | null>(null);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = event.currentTarget;
		const data = new FormData(form);
		setStatus("loading");
		setMessage("");

		try {
			const payload = await postPhpApi<{ message: string }>("contact", {
				name: data.get("name"),
				email: data.get("email"),
				phone: data.get("phone") || null,
				organization: data.get("organization") || null,
				interest: activeType,
				message: data.get("message"),
				source: "website-contact",
			});
			setStatus("success");
			setMessage(payload.message);
			form.reset();
		} catch (error) {
			setStatus("error");
			setMessage(error instanceof Error ? error.message : "Submission failed.");
		}
	}

	return (
		<section className="container-default section-shell" id="contact" aria-labelledby="contact-form-title">
			<div className="grid gap-x-6 gap-y-12 border-t border-[#d6d6d1] pt-16 lg:grid-cols-12 dark:border-white/10">
				<div className="lg:col-span-4">
					<p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Contact &amp; Collaboration</p>
					<h2
						id="contact-form-title"
						className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
					>
						Send us a message.
					</h2>
					<p className="mt-5 text-lg text-black/70 dark:text-white/70">
						Pick what you are here for, tell us what you need, and a person will come back to you. Nothing here is
						automated away.
					</p>
					<p className="mt-5 text-base text-black/65 dark:text-white/65">
						Prefer not to use the form?{" "}
						<a href={MAILTO} className="font-semibold text-[#0e0e0e] underline underline-offset-4 dark:text-white">
							{EMAIL}
						</a>{" "}
						or{" "}
						<a href={TEL} className="font-semibold text-[#0e0e0e] underline underline-offset-4 dark:text-white">
							{PHONE_DISPLAY}
						</a>
						.
					</p>
				</div>
				<div className="lg:col-span-7 lg:col-start-6">
					<div className="flex flex-wrap gap-2" role="group" aria-label="What is this about?">
						{formOptions.map((option) => (
							<button
								key={option.value}
								type="button"
								aria-pressed={activeType === option.value}
								onClick={() => setActiveType(option.value)}
								className={`${PILL} ${activeType === option.value ? PILL_ON : PILL_OFF}`}
							>
								{option.label}
							</button>
						))}
					</div>
					<p className="mt-4 text-base text-black/65 dark:text-white/65">
						{formOptions.find((option) => option.value === activeType)?.summary}
					</p>
					<form ref={formRef} onSubmit={submit} className="mt-8 space-y-6">
						<input type="hidden" name="type" value={activeType} />
						<input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
						<div className="grid gap-6 sm:grid-cols-2">
							<div>
								<label className={LABEL} htmlFor="name">
									Full name
								</label>
								<input id="name" name="name" required autoComplete="name" className={FIELD} />
							</div>
							<div>
								<label className={LABEL} htmlFor="email">
									Email
								</label>
								<input id="email" name="email" type="email" required autoComplete="email" className={FIELD} />
							</div>
						</div>
						<div className="grid gap-6 sm:grid-cols-2">
							<div>
								<label className={LABEL} htmlFor="organization">
									Organization
								</label>
								<input id="organization" name="organization" autoComplete="organization" className={FIELD} />
							</div>
							<div>
								<label className={LABEL} htmlFor="phone">
									Phone
								</label>
								<input id="phone" name="phone" type="tel" autoComplete="tel" className={FIELD} />
							</div>
						</div>
						<div>
							<label className={LABEL} htmlFor="message">
								What would you like to build?
							</label>
							<textarea id="message" name="message" rows={5} required className={FIELD} />
						</div>
						<div className="text-base" aria-live="polite">
							{status === "error" && <p className="text-red-700 dark:text-red-400">{message}</p>}
							{status === "success" && <p className="text-green-700 dark:text-green-400">{message}</p>}
						</div>
						<button type="submit" disabled={status === "loading"} className="btn-primary w-full justify-center disabled:opacity-70 sm:w-auto">
							{status === "loading" ? "Submitting..." : "Submit request"}
						</button>
					</form>
				</div>
			</div>
		</section>
	);
};

export default ContactSection;
