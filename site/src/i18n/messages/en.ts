const en = {
  name: 'PiP for Instagram Calls',
  nav: { changelog: 'Changelog', privacy: 'Privacy', source: 'Source code', language: 'Language' },
  legal:
    'Not affiliated with, endorsed by or sponsored by Instagram or Meta. Instagram is a trademark of Meta Platforms, Inc.',
  home: {
    title: 'Picture in Picture for Instagram Video Calls',
    description:
      'Add picture in picture to Instagram video calls in Chrome. The call stays in a small window on top of every tab and app. Free, with no account or tracking.',
    headline: 'Switch tabs.\nThey stay.',
    lead: 'PiP for Instagram Calls adds picture-in-picture to Instagram video calls. The call stays in a small window on top of everything else you do.',
    install: 'Add to Chrome',
    price: 'Free, for Chrome on a computer',
  },
  demo: {
    title: 'Try it here',
    call: 'Video call',
    other: 'Another tab',
    popOut: 'Pop out',
    putBack: 'Put back',
    sayCall: 'Click “Pop out” in the call.',
    sayCallOut: 'It is floating. Now open the other tab.',
    sayOther: 'The call is still going, but you cannot see it. Go back and pop it out.',
    sayOtherOut: 'You switched tabs, and they are still there.',
  },
  steps: {
    title: 'How to pop it out',
    list: [
      {
        title: 'Start a video call',
        text: 'On instagram.com, in Chrome. The button is not there before the call starts.',
      },
      {
        title: 'Click the button in the corner',
        text: 'It is at the top right of the call, next to the settings.',
      },
      {
        title: 'Go to any tab or app',
        text: 'The video floats on top. Move it or resize it. Click again to put it back.',
      },
    ],
    caption:
      'The top right corner of a call. The first button is the one this extension adds. In a real call it matches the others.',
  },
  questions: {
    title: 'Questions',
    list: [
      {
        question: 'Why is picture-in-picture not working in Instagram calls?',
        answer:
          'Instagram turns it off for the call video, together with the right-click menu. Chrome can still show that video in a small window, but the page has no button for it. This extension adds the button.',
      },
      {
        question: 'I installed it and nothing changed',
        answer:
          'That is normal. The button only appears during a call, at the top right of the call page.',
      },
      {
        question: 'Can it show a voice call?',
        answer: 'No. The window shows video, so the other person’s camera has to be on.',
      },
      {
        question: 'Can you see my calls?',
        answer:
          'No. Everything happens in your browser. The extension has no account and no tracking, and it sends nothing anywhere.',
      },
    ],
  },
  welcome: {
    title: 'Welcome to PiP for Instagram Calls',
    headline: 'Pip is ready to float',
    lead: 'PiP for Instagram Calls is installed. Start a video call on Instagram and look at the top right corner. It works in tabs you already had open, so there is nothing to reload.',
    open: 'Open Instagram',
  },
  goodbye: {
    title: 'Goodbye from PiP for Instagram Calls',
    headline: 'Pip has left the call',
    lead: 'PiP for Instagram Calls is removed from Chrome.',
    restore: 'Removed it by mistake? Add it again',
    question: 'Why did you remove it?',
    reasons: {
      button: 'I could not find the button',
      broken: 'It did not work in my call',
      unneeded: 'I do not need it now',
      other: 'Something else',
    },
    detail: 'What happened? You can leave this empty.',
    send: 'Send answer',
    stored:
      'Only the reason, your text and the date are stored. Please leave out names and other personal details.',
  },
  thanks: {
    headline: 'Thank you',
    lead: 'Your answer arrived. You can close this tab.',
    home: 'Go to the home page',
  },
};

export type Messages = typeof en;

export default en;
