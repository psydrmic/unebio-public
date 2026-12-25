<?php

namespace App\Events;

use App\Models\Comment;
use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Queue\SerializesModels;

class CommentPosted implements ShouldBroadcastNow
{
    use SerializesModels;

    public function __construct(public Comment $comment) {}

    /**
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        return [new Channel('post.'.$this->comment->post_id)];
    }

    public function broadcastAs(): string
    {
        return 'CommentPosted';
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        $this->comment->loadMissing('user:id,name,username,avatar');

        return [
            'comment' => [
                'id' => $this->comment->id,
                'content' => $this->comment->content,
                'parent_id' => $this->comment->parent_id,
                'created_at' => $this->comment->created_at->diffForHumans(),
                'user' => [
                    'id' => $this->comment->user->id,
                    'name' => $this->comment->user->name,
                    'username' => $this->comment->user->username,
                    'avatar' => $this->comment->user->avatar,
                ],
            ],
        ];
    }
}
