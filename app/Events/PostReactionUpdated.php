<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Queue\SerializesModels;

class PostReactionUpdated implements ShouldBroadcastNow
{
    use SerializesModels;

    /**
     * @param  array<string, int>  $counts
     */
    public function __construct(
        public int $postId,
        public array $counts,
    ) {}

    /**
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        return [new Channel('post.'.$this->postId)];
    }

    public function broadcastAs(): string
    {
        return 'PostReactionUpdated';
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return ['counts' => $this->counts];
    }
}
