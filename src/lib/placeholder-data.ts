
import type { NavLink, Sermon, Event, Ministry, Testimonial, FeaturedItem } from './types';

export const NAV_LINKS: NavLink[] = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/ministries', label: 'Ministries' },
  { href: '/sermons', label: 'Sermons' },
  { href: '/events', label: 'Events' },
  { href: '/give', label: 'Give' },
  { href: '/contact', label: 'Contact' },
];

export const SERMONS: Sermon[] = [
  {
    id: '1',
    title: 'UNDERSTANDING THE POWER OF COVENANT || SUNDAY CELEBRATION SERVICE',
    speaker: 'Rev. Francis Oracle',
    date: '2024-07-21',
    videoUrl: 'https://youtu.be/Qp_MMC5ndpo?si=4eFuVoKZrwQYMk5n',
    summary: 'An inspiring message on how forgiveness can transform your life and relationships. Discover the freedom that comes from letting go of past hurts.',
    imageId: 'sermon-1',
  },
  {
    id: '2',
    title: 'COVENANT BENEFITES || EMPOWERMENT AND HOLY COMMUNION',
    speaker: 'Rev. Francis Oracle',
    date: '2024-07-14',
    videoUrl: 'https://youtu.be/Yv80EO6kuSM?si=KOls2McpkrAVFGlx',
    summary: 'Explore what it means to live a life aligned with God\'s purpose. This sermon provides practical steps to find your calling.',
    imageId: 'sermon-2',
  },
  {
    id: '3',
    title: 'UNDERSTANDING ANOINTING',
    speaker: 'Rev. Francis Oracle',
    date: '2024-07-07',
    videoUrl: 'https://youtu.be/DU4gpEreebM?si=8vqXHVuRP3hf5V7C',
    summary: 'Learn how to maintain your faith and find peace even when the future is unclear. A message of hope and resilience.',
    imageId: 'sermon-3',
  },
  {
    id: '4',
    title: 'The Art of Neighborly Love',
    speaker: 'Rev. Francis Oracle',
    date: '2024-06-30',
    videoUrl: 'https://youtu.be/76MFUKD3H0Q?si=Oq_t_XSbInPglJVW',
    summary: 'A deep dive into the commandment to love our neighbors, with practical advice for building a stronger, more compassionate community.',
    imageId: 'sermon-4',
  },
];

export const EVENTS: Event[] = [
  {
    id: '1',
    title: 'Weekly Sunday Service',
    date: 'Sundays',
    time: '8:00 AM - 2:00 PM',
    location: 'Nakuru',
    description: 'Join us for a spirit-filled Sunday service with live worship, a powerful sermon from Rev. Francis Oracle, and a welcoming community. A perfect way to start your week grounded in faith.',
    videoUrl: 'https://youtu.be/76MFUKD3H0Q?si=Oq_t_XSbInPglJVW'
  },
  {
    id: '4',
    title: 'Mid-Week Service',
    date: 'Wednesdays',
    time: '6:00 PM - 7:30 PM',
    location: 'Church Sanctuary',
    description: 'Recharge your faith with our mid-week empowerment service. A time for deeper worship, biblical study, and fellowship to carry you through the rest of the week.',
    videoUrl: 'https://youtu.be/hNogJMrwa7o?si=bhPLz3hYzsWPtkC8',
  },
  {
    id: '2',
    title: 'Youth Group Movie Night',
    date: 'Friday, August 16, 2024',
    time: '7:00 PM',
    location: 'Church Fellowship Hall',
    description: 'Calling all youth! Join us for a fun-filled movie night with friends. We\'ll have popcorn, snacks, and a great film that inspires and entertains.',
    imageId: 'event-3',
    videoUrl: 'https://youtu.be/Yi-Q2amyHzs'
  },
  {
    id: '3',
    title: 'Quarterly Food Drive',
    date: 'Sunday, August 25, 2024',
    time: '9:00 AM - 1:00 PM',
    location: 'Church Entrance',
    description: 'Be the hands and feet of Jesus by supporting our community food drive. Your donations of non-perishable items will help bless local families in need.',
    imageId: 'event-2',
  },
];

export const MINISTRIES: Ministry[] = [
    {
        id: '1',
        title: 'MOUNTAIN OF DELIVERANCE',
        description: 'Our core ministry is the church itself, a community dedicated to serving God, supporting one another, and spreading the message of love and faith. We are a church without walls, using technology to connect a global congregation and create a sanctuary for all who seek spiritual growth and belonging.',
        leader: 'Rev. Francis Oracle',
        contact: 'framwangi2004@gmail.com'
    }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Missy Stowe',
    quote: "The evidence of God's grace, mercy, and love are boundless for me. He has blessed me beyond measure and directs my every moment on this journey of life until I'm with Him in eternity.",
    imageId: 'testimonial-1',
    link: {
      href: '/contact',
      label: 'Learn About Connect',
    },
  },
  {
    id: '2',
    name: 'Teia Carter',
    quote: "I never genuinely wanted a relationship with Jesus growing up — but now I know I am chosen and He will stand by my side no matter what I'm going through.",
    imageId: 'testimonial-2',
    link: {
      href: '/about',
      label: 'Learn About Jesus',
    },
  },
  {
    id: '3',
    name: 'Alex Johnson',
    quote: "Finding this community has been a true blessing. I've found friendship, support, and a deeper connection to my faith. It feels like home.",
    imageId: 'testimonial-3',
    link: {
      href: '/ministries',
      label: 'Find a Group',
    },
  }
];

export const FEATURED_CONTENT: FeaturedItem[] = [
  {
    id: 'featured-1',
    title: 'How to deal with depression',
    href: '/topics/depression',
    imageId: 'featured-1',
  },
  {
    id: 'featured-2',
    title: 'How to fight back against the idol of productivity',
    href: '/topics/productivity',
    imageId: 'featured-2',
  },
  {
    id: 'featured-3',
    title: 'Three things you need to know about speaking in tongues',
    href: '/topics/speaking-in-tongues',
    imageId: 'featured-3',
  },
  {
    id: 'featured-4',
    title: 'What is baptism and why is it important?',
    href: '/topics/baptism',
    imageId: 'featured-4',
  },
  {
    id: 'featured-5',
    title: 'What is communion and why do we do it?',
    href: '/topics/communion',
    imageId: 'featured-5',
  },
];

export const TOPICS: FeaturedItem[] = [
  {
    id: 'topic-1',
    title: 'Money',
    href: '/topics/money',
    imageId: 'topic-money',
  },
  {
    id: 'topic-2',
    title: 'Addiction',
    href: '/topics/addiction',
    imageId: 'topic-addiction',
  },
  {
    id: 'topic-3',
    title: 'Anxiety',
    href: '/topics/anxiety',
    imageId: 'topic-anxiety',
  },
  {
    id: 'topic-4',
    title: 'Marriage',
    href: '/topics/marriage',
    imageId: 'topic-marriage',
  },
  {
    id: 'topic-5',
    title: 'Parenting',
    href: '/topics/parenting',
    imageId: 'topic-parenting',
  },
];
