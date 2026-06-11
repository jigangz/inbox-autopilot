import type { IncomingEmail } from "./types";

export interface SampleDef {
  key: string;
  label: string;
  hint: string;
  emoji: string;
  email: Omit<IncomingEmail, "id" | "receivedAt" | "source">;
}

export const SAMPLES: SampleDef[] = [
  {
    key: "quote",
    label: "Quote request",
    hint: "a new lead worth $$",
    emoji: "💰",
    email: {
      from: "Sarah Mitchell",
      fromEmail: "sarah.mitchell74@gmail.com",
      subject: "Quote for kitchen sink replacement + dishwasher hookup",
      body: `Hi there,

We just bought a place in North Vancouver and the kitchen sink is ancient — we'd like it replaced with an undermount double basin, and we also need our new Bosch dishwasher hooked up.

Our budget is around $800 for both jobs. Ideally sometime in the next two weeks? I work from home so most weekdays are fine.

You can reach me here or at 604-555-0142.

Thanks!
Sarah Mitchell`,
    },
  },
  {
    key: "complaint",
    label: "Angry customer",
    hint: "urgent — needs a human now",
    emoji: "🔥",
    email: {
      from: "Dave Kowalski",
      fromEmail: "dave@kowalskibistro.ca",
      subject: "WATER LEAKING THROUGH MY CEILING — your guy was here YESTERDAY",
      body: `This is Dave from Kowalski Bistro on Lonsdale.

Your technician "fixed" the upstairs bathroom pipe yesterday and now water is coming through my dining room ceiling DURING SERVICE. I have customers sitting under a tarp right now.

I've called twice and got voicemail. If someone is not here within the hour I'm calling another company and disputing the invoice.

604-555-0177. Call me NOW.

Dave`,
    },
  },
  {
    key: "spam",
    label: "Cold spam",
    hint: "should be filtered, not answered",
    emoji: "🗑️",
    email: {
      from: "Brayden",
      fromEmail: "brayden@rankboost-digital.biz",
      subject: "Northshore Plumbing — you're INVISIBLE on Google (quick fix inside)",
      body: `Hey,

I was searching for plumbers in Vancouver and guess what — your competitors show up on page 1 and you DON'T.

My agency RankBoost Digital has helped 200+ home-service businesses 3x their leads with our proprietary AI SEO system. We have 2 spots left this month.

Book a free strategy call here: rankboost-digital.biz/call

To your success,
Brayden
P.S. This works even if you've been burned by SEO agencies before!`,
    },
  },
];
