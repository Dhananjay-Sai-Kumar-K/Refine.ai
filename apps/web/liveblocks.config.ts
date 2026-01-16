import { createClient } from "@liveblocks/client";
import { createRoomContext } from "@liveblocks/react";

const client = createClient({
    publicApiKey: process.env.NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY || "pk_dev_placeholder",
    // throttle: 16,
});

type Presence = {
    // cursor: { x: number, y: number } | null,
    // ...
};

type UserMeta = {
    id: string;
    info: {
        // name: string,
        // avatar: string,
    };
};

export const {
    RoomProvider,
    useOthers,
    useSelf,
    useMyPresence,
    useThreads,
} = createRoomContext<Presence, {}, UserMeta>(client);
