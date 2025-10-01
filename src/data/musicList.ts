// 音乐列表配置
export interface MusicTrack {
  id: number;
  src: string;
  cover: string;
  title: string;
  artist?: string;
}

export const musicList: MusicTrack[] = [
  {
    id: 1,
    src: "/audio/space-sound.mp3",
    cover: "/images/space-sound.jpg",
    title: "太空之声",
    artist: "Space Sound"
  },
  {
    id: 2,
    src: "/audio/宋冬野 - 给抱着盒子的姑娘.mp3",
    cover: "/images/宋东野 - 给抱着盒子的姑娘.jpg",
    title: "给抱着盒子的姑娘",
    artist: "宋冬野"
  }
];

// 默认播放的音乐（可以修改为你想要的）
export const defaultMusic = musicList[0];
