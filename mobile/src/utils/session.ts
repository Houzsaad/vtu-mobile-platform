let unlocked = false;

export const isUnlocked = () => unlocked;
export const setUnlocked = (value: boolean) => {
  unlocked = value;
};