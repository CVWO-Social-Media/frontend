export type Topic = {
    id: number;
    name: string;
    description: string;
    createdAt: string;
};

export type TopicInput = Pick<Topic, "name" | "description">;

export type TopicAction = 
    | { kind: "create" } 
    | { kind: "edit"; topic: Topic }
    | { kind: "delete"; topic: Topic };


export type AdminSectionProps = {
    onDenied: (message: string) => void;
};

export type TopicDialogProps = AdminSectionProps & {
    action: TopicAction;
    onClose: () => void;
    onSaved: (message: string) => void;
};

export type TopicAdminUser = {
    id: number;
    username: string;
};

export type TopicAdminsDialogProps = AdminSectionProps & {
    topic: Topic;
    onClose: () => void;
};