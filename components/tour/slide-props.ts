// What every slide of the tour is given. `isShown` turns true once the colour has opened over it:
// its show begins then.
export type SlideProps = {
  isShown: boolean;
  isStill: boolean;
  onReady: () => void;
  onFail: () => void;
};
