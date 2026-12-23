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

const LABEL = "text-sm font-medium text-black/70 dark:text-white/70";
const FIELD =
	"mt-2 w-full rounded-2xl border border-black/15 bg-white px-4 py-3 text-black placeholder:text-black/40 transition focus:border-[var(--gold-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-primary)]/30 dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40";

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
			<div className="moving-border rounded-[2rem] p-[1.5px] shadow-xl">
				<div className="relative overflow-hidden rounded-[calc(2rem-1.5px)] bg-white p-6 sm:p-10 dark:bg-[#0b0b0b]">
					<div className="spotlight-glow" aria-hidden="true" />
					<div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
					<div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
						<div>
							<p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Contact &amp; Collaboration</p>
							<h2
								id="contact-form-title"
								className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] text-black sm:text-4xl dark:text-white"
							>
								Send us a message.
							</h2>
							<p className="mt-4 text-black/70 dark:text-white/70">
								Pick what you are here for, tell us what you need, and a person will come back to you. Nothing here is
								automated away.
							</p>
							<p className="mt-4 text-black/60 dark:text-white/60">
								Prefer not to use the form?{" "}
								<a href={MAILTO} className="font-medium text-black underline underline-offset-4 dark:text-white">
									{EMAIL}
								</a>{" "}
								or{" "}
								<a href={TEL} className="font-medium text-black underline underline-offset-4 dark:text-white">
									{PHONE_DISPLAY}
								</a>
								.
							</p>
						</div>
						<div>
							<div className="flex flex-wrap gap-2" role="group" aria-label="What is this about?">
								{formOptions.map((option) => (
									<button
										key={option.value}
										type="button"
										aria-pressed={activeType === option.value}
										onClick={() => setActiveType(option.value)}
										className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
											activeType === option.value
												? "border-transparent bg-gold-primary text-black"
												: "border-black/15 text-black/70 hover:border-black/35 dark:border-white/15 dark:text-white/70 dark:hover:border-white/35"
										}`}
									>
										{option.label}
									</button>
								))}
							</div>
							<p className="mt-3 text-sm text-black/60 dark:text-white/60">
								{formOptions.find((option) => option.value === activeType)?.summary}
							</p>
							<form ref={formRef} onSubmit={submit} className="mt-6 space-y-4">
								<input type="hidden" name="type" value={activeType} />
								<input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
								<div className="grid gap-4 sm:grid-cols-2">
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
								<div className="grid gap-4 sm:grid-cols-2">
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
									<textarea id="message" name="message" rows={4} required className={FIELD} />
								</div>
								<div className="text-sm" aria-live="polite">
									{status === "error" && <p className="text-red-700 dark:text-red-400">{message}</p>}
									{status === "success" && <p className="text-green-700 dark:text-green-400">{message}</p>}
								</div>
								<button type="submit" disabled={status === "loading"} className="btn-primary w-full justify-center disabled:opacity-70">
									{status === "loading" ? "Submitting..." : "Submit request"}
								</button>
							</form>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};

export default ContactSection;
