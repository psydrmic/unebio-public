<?php

namespace Tests\Unit;

use App\Services\ImageCompressor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImageCompressorTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_animated_gif_is_stored_untouched_to_keep_its_animation(): void
    {
        Storage::fake('public');

        $gif = base64_decode('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==');
        $file = UploadedFile::fake()->createWithContent('animated.gif', $gif);

        $path = ImageCompressor::store($file, 'posts');

        $this->assertStringEndsWith('.gif', $path);
        $this->assertSame($gif, Storage::disk('public')->get($path));
    }

    public function test_a_non_gif_image_is_still_compressed_to_jpg(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('photo.png', 50, 50);

        $path = ImageCompressor::store($file, 'posts');

        $this->assertStringEndsWith('.jpg', $path);
    }
}
