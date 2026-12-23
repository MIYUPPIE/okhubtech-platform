<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

/**
 * Create or update an admin panel account.
 *
 * The password is read from a prompt, or from OKHUB_ADMIN_PASSWORD for
 * scripted setups; it is never accepted as an argument, where it would land
 * in shell history.
 */
final class CreateAdmin extends Command
{
    protected $signature = 'okhub:admin
        {email : Login email}
        {--name= : Display name}
        {--role=admin : admin, editor or none (none removes access)}';

    protected $description = 'Create or update an admin panel account';

    public function handle(): int
    {
        $email = strtolower(trim((string) $this->argument('email')));
        $role = (string) $this->option('role');
        $existing = User::query()->where('email', $email)->first();

        $password = getenv('OKHUB_ADMIN_PASSWORD') ?: null;
        if ($password === null && ($existing === null || $this->confirm('Set a new password?', false))) {
            $password = (string) $this->secret('Password (at least 12 characters)');
        }

        $validator = Validator::make(
            ['email' => $email, 'role' => $role, 'password' => $password],
            [
                'email' => ['required', 'email:rfc'],
                'role' => ['required', 'in:'.implode(',', User::ROLES)],
                'password' => [$existing === null ? 'required' : 'nullable', 'string', 'min:12'],
            ],
        );
        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = $existing ?? new User(['email' => $email]);
        $user->name = (string) ($this->option('name') ?: $user->name ?: strstr($email, '@', true));
        $user->role = $role;
        if ($password !== null) {
            $user->password = $password;
        }
        $user->save();

        $this->info(($existing ? 'Updated' : 'Created')." {$user->email} as {$user->role}.");

        return self::SUCCESS;
    }
}
