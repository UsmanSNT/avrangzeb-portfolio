/** Colour roles shared by every diagram; each maps to a theme token, so light and dark themes both work. */
export type Tone = "cyan" | "green" | "amber" | "red" | "blue" | "violet" | "muted";

/** Device drawings available in topology and flow diagrams. `host` is kept as an alias of `pc`. */
export type DeviceKind =
  | "host"
  | "pc"
  | "laptop"
  | "phone"
  | "server"
  | "printer"
  | "ipphone"
  | "camera"
  | "attacker"
  | "hub"
  | "switch"
  | "l3switch"
  | "router"
  | "homerouter"
  | "firewall"
  | "ap"
  | "cloud";

/** Cable or connection drawn between two devices. */
export type LinkMedium = "copper" | "fiber" | "wireless" | "serial" | "trunk" | "tunnel" | "console";

export type SceneNode = {
  id: string;
  label: string;
  device: DeviceKind;
  /** Grid cell: column, then row (both from 0). Fractions such as 0.5 centre a node between two columns. */
  at: readonly [number, number];
  /** Short monospaced detail under the label: an IP, a MAC or an interface. */
  sub?: string;
};

export type SceneLink = {
  a: string;
  b: string;
  medium?: LinkMedium;
  /** Short label in the middle of the cable, e.g. "Gi0/1" or "VLAN 10, 20". */
  label?: string;
};

/** Coloured background area that groups devices, e.g. a VLAN, a site or the inside of a NAT. */
export type SceneZone = {
  label: string;
  tone: Tone;
  /** Top-left and bottom-right grid cells covered by the zone (inclusive). */
  from: readonly [number, number];
  to: readonly [number, number];
};

export type FlowPacket = {
  /** Node ids the packet visits, in order (at least two). */
  path: readonly string[];
  /** What travels: "ARP?", "SYN", "DNS so'rov"… Keep it short: it is drawn on a small pill. */
  label: string;
  tone?: Tone;
  /** The packet is discarded at the last node of `path` (ACL deny, TTL = 0, no route…). */
  drop?: boolean;
  /** Start only after the packets listed before it in the frame have arrived (a reply, a next hop…). */
  then?: boolean;
};

/** One beat of a flow animation. */
export type FlowFrame = {
  caption: string;
  /** Packets that move during this beat; several packets move at the same time (e.g. a broadcast). */
  packets?: readonly FlowPacket[];
  /** Nodes highlighted during this beat. */
  focus?: readonly string[];
  /** Links drawn as down or blocked during this beat (in addition to the scene-wide `blocked`). */
  blocked?: readonly (readonly [string, string])[];
  /** A table that changes as the story goes on: MAC table, ARP cache, NAT table… */
  table?: { title: string; rows: readonly string[] };
};

/** Fields of a protocol header, packed into rows of `rowBits` bits. */
export type HeaderField = {
  name: string;
  /** Short name shown inside narrow cells; defaults to `name`. */
  short?: string;
  bits: number;
  detail: string;
  tone?: Tone;
};

export type EncapBlock = {
  /** Stable id: a block with the same id slides instead of re-appearing between frames. */
  id: string;
  text: string;
  tone: Tone;
  /** Relative width (default 1). */
  size?: number;
};

/** Hotspot ids each device illustration provides. */
export type DevicePartIds = {
  switch: "leds" | "ports" | "uplinks" | "console" | "mode";
  router: "power" | "slots" | "usb" | "console" | "ports";
  "home-router": "antennas" | "power" | "reset" | "wan" | "lan" | "usb";
  rack: "patch" | "manager" | "switch" | "router" | "firewall" | "server" | "ups";
  optics: "sfp" | "lc" | "smf" | "mmf" | "rj45";
};

export type DeviceModel = keyof DevicePartIds;

export type DeviceVisual = {
  [M in DeviceModel]: {
    kind: "device";
    model: M;
    /** Name of the device shown above the drawing. */
    title: string;
    parts: readonly { id: DevicePartIds[M]; label: string; text: string }[];
  };
}[DeviceModel];

/** Data-driven diagrams, rendered by components/courses/visuals. */
export type Visual =
  | {
      kind: "stack";
      /** Listed top to bottom. */
      layers: readonly { label: string; note?: string; accent?: boolean }[];
    }
  | {
      kind: "sequence";
      actors: readonly string[];
      /** `from` and `to` are indexes into `actors`; `note` explains the message in the caption. */
      messages: readonly { from: number; to: number; label: string; note?: string }[];
    }
  | {
      kind: "topology";
      nodes: readonly { id: string; label: string; icon: DeviceKind; sub?: string }[];
      links: readonly (readonly [string, string])[];
    }
  | {
      /** Decoded packet, shown like Wireshark's packet details pane. */
      kind: "packet";
      layers: readonly { name: string; fields: readonly { name: string; value: string; highlight?: boolean }[] }[];
    }
  | {
      /** Animated network: packets travel between devices, beat by beat, with captions. */
      kind: "flow";
      /** One sentence describing the whole scene (read by screen readers). */
      title: string;
      /** Grid columns; defaults to the right-most node column + 1. Set it when zones reach past the last node. */
      cols?: number;
      nodes: readonly SceneNode[];
      links: readonly SceneLink[];
      zones?: readonly SceneZone[];
      /** Links that stay down or blocked for the whole animation. */
      blocked?: readonly (readonly [string, string])[];
      frames: readonly FlowFrame[];
    }
  | {
      /** Data being wrapped (or unwrapped) frame by frame: encapsulation, tagging, tunnelling. */
      kind: "encap";
      frames: readonly { label: string; caption: string; blocks: readonly EncapBlock[] }[];
    }
  | {
      /** Protocol header drawn to scale, field by field. */
      kind: "header";
      title: string;
      /** Bits per row: 32 for IPv4/TCP/UDP. */
      rowBits: number;
      fields: readonly HeaderField[];
    }
  | {
      /** An IPv4 address and its mask in binary: network and host bits, network and broadcast addresses. */
      kind: "bits";
      address: string;
      prefix: number;
    }
  | {
      /** Side-by-side comparison of two to four things. */
      kind: "compare";
      columns: readonly { title: string; device?: DeviceKind; tone?: Tone }[];
      rows: readonly { label: string; values: readonly string[] }[];
    }
  | {
      /** RJ45 wiring: one standard, both standards, or a whole cable. */
      kind: "pinout";
      mode: "t568b" | "compare" | "straight" | "crossover";
    }
  | {
      /** States or stages that follow one another, with optional durations. */
      kind: "timeline";
      stages: readonly { label: string; note: string; duration?: string; tone?: Tone }[];
    }
  | DeviceVisual;

/** Short explanation: one idea per step. */
export type LearnStep = {
  type: "learn";
  title: string;
  body: string;
  points?: readonly string[];
  visual?: Visual;
  /** Sample terminal output / notation, rendered as a monospaced block. */
  terminal?: readonly string[];
};

/** Multiple choice; the learner must pick the right option to continue. */
export type QuizStep = {
  type: "quiz";
  question: string;
  options: readonly string[];
  answerIndex: number;
  explanation: string;
};

export type LabCommand = {
  command: string;
  /** What the command does, in one short sentence. */
  note: string;
  /** Operating system or tool the command belongs to, e.g. "Windows". */
  os?: string;
  /** What a failure of this command usually means (used in diagnostic sequences). */
  ifFails?: string;
};

/**
 * `sequence`: run all commands in the listed order (numbered).
 * `choose-one`: alternatives for different systems; run only the one that fits.
 */
export type LabCommands = {
  mode: "sequence" | "choose-one";
  items: readonly LabCommand[];
};

/** Hands-on task on a real machine or in Packet Tracer; each task is ticked off. */
export type LabStep = {
  type: "lab";
  title: string;
  tasks: readonly string[];
  commands?: LabCommands;
  expected: string;
};

/** Typing drill: the learner types ONE of the listed commands from memory `reps` times. */
export type TypeStep = {
  type: "type";
  title: string;
  prompt: string;
  /** Equivalent commands (usually one per operating system); typing any one counts. */
  options: readonly { command: string; os?: string }[];
  reps: number;
};

/** Free-text answer to a calculation or recall question. */
export type InputStep = {
  type: "input";
  question: string;
  answers: readonly string[];
  hint?: string;
  explanation: string;
  placeholder?: string;
};

/** Offline drill (paper, fingers, speaking) with an optional countdown. */
export type PracticeStep = {
  type: "practice";
  title: string;
  instructions: readonly string[];
  seconds?: number;
};

/** Toggle 8 bits to reach each target number. */
export type BinaryStep = {
  type: "binary";
  title: string;
  prompt: string;
  targets: readonly number[];
};

/** Put items in the right order; `items` are listed in the CORRECT order (the UI scrambles them). */
export type OrderStep = {
  type: "order";
  title: string;
  prompt: string;
  items: readonly string[];
};

/** Interactive CIDR prefix explorer. */
export type CidrStep = {
  type: "cidr";
  title: string;
  prompt: string;
};

export type CliLine = {
  /** Device prompt before the command, e.g. "Switch>" or "R1(config-if)#". */
  prompt: string;
  /** Plain-language description of what the learner must do now. */
  task: string;
  /**
   * Accepted commands in full form; the first one is shown as the hint.
   * IOS-style abbreviations of keywords (conf t, int g0/0, sh run) are accepted automatically.
   */
  accept: readonly string[];
  /** What the command did, shown once it is entered. */
  explain: string;
  /** Simulated device output printed after the command. */
  output?: readonly string[];
};

/** Simulated terminal: the learner types each command in order. */
export type CliStep = {
  type: "cli";
  title: string;
  scenario: string;
  /**
   * "ios" (default): Cisco IOS, keyword and interface abbreviations are accepted.
   * "linux": a Linux shell, commands must be typed in full (whitespace and case are normalized).
   */
  shell?: "ios" | "linux";
  lines: readonly CliLine[];
};

/** Unlimited randomized practice; solved after `goal` correct answers in a row. */
export type TrainerStep = {
  type: "trainer";
  title: string;
  prompt: string;
  kind: "binary" | "subnet" | "wildcard";
  goal: number;
};

export type ExamQuestion = {
  question: string;
  options: readonly string[];
  answerIndex: number;
  explanation: string;
  /** Short topic label, listed after a failed attempt so the learner knows what to revise. */
  topic: string;
};

/** Scored exam: one attempt per question, solved when the score reaches `passPercent`. */
export type ExamStep = {
  type: "exam";
  title: string;
  intro: string;
  passPercent: number;
  questions: readonly ExamQuestion[];
};

export type Step =
  | LearnStep
  | QuizStep
  | LabStep
  | TypeStep
  | InputStep
  | PracticeStep
  | BinaryStep
  | OrderStep
  | CidrStep
  | CliStep
  | TrainerStep
  | ExamStep;

export type Lesson = {
  id: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  /** What the learner will be able to do after this lesson (shown on the intro screen). */
  goals: readonly string[];
  /** Tools needed for the labs, e.g. a terminal or Packet Tracer. */
  requires?: string;
  /** Key takeaways shown on the completion screen. */
  recap: readonly string[];
  steps: readonly Step[];
};

export type CourseLevelId = "beginner" | "intermediate" | "advanced";

export type CourseLevel = {
  id: string;
  order: number;
  title: string;
  description: string;
  /** Question every learner should be able to answer after finishing this level. */
  outcome: string;
  lessons: readonly Lesson[];
};
