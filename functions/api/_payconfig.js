// Payment details shown to students on the purchase page.
// Edit this file (or set PAY_CONFIG as a JSON environment variable) and nothing else needs to change.
// Leave a value as "SET-ME" and the page shows a clear "details not set yet" note instead of a broken instruction.
export default {
  manual: true,
  headline: 'বিকাশ বা ব্যাংক ট্রান্সফার',
  note: 'ট্রান্সফারের নোটে অবশ্যই অর্ডার নম্বরটি লিখুন। নম্বর ছাড়া টাকা চেনা যায় না, তাই কোর্স খুলতে দেরি হবে।',
  channels: [
    { label: 'বিকাশ (পার্সোনাল)', value: 'SET-ME', kind: 'mobile' },
    { label: 'ব্যাংক', value: 'SET-ME', kind: 'bank' }
  ],
  support: 'SET-ME'
};
