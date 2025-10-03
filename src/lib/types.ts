
export type Sermon = {
  id: string;
  title: string;
  speaker: string;
  date: string;
  videoUrl: string;
  summary: string;
  imageId: string;
};

export type Ministry = {
  id: string;
  title: string;
  description: string;
  leader: string;
  contact: string;
};

export type Event = {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  imageId?: string;
  videoUrl?: string;
  videoUrlDesktop?: string;
  videoUrlMobile?: string;
};

export type NavLink = {
  href: string;
  label: string;
};

export type Testimonial = {
  id: string;
  name: string;
  quote: string;
  imageId: string;
  link: {
    href: string;
    label: string;
  };
};

export type FeaturedItem = {
  id: string;
  title: string;
  href: string;
  imageId: string;
};
