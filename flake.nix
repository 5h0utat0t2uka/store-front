{
  description = "A flake for a Node.js development environment with pnpm and TypeScript support.";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    flake-utils.url = "github:numtide/flake-utils";
    git-hooks.url = "github:cachix/git-hooks.nix";
    microcms-skills = {
      url = "github:microcmsio/skills";
      flake = false;
    };
    resend-skills = {
      url = "github:resend/resend-skills";
      flake = false;
    };
  };

  outputs =
    {
      nixpkgs,
      flake-utils,
      git-hooks,
      microcms-skills,
      resend-skills,
      ...
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = import nixpkgs {
          inherit system;
        };
        runtimes = import ./nix/runtimes.nix {
          inherit pkgs system;
        };
        projectSkills = [
          "${microcms-skills}/skills/microcms-docs"
          "${microcms-skills}/skills/microcms-guide"
          "${microcms-skills}/skills/microcms-nextjs"
          "${resend-skills}/skills/email-best-practices"
          "${resend-skills}/skills/react-email"
          "${resend-skills}/skills/resend"
        ];
        preCommit = import ./nix/pre-commit.nix {
          inherit
            pkgs
            git-hooks
            system
            runtimes
            ;
          src = ./.;
        };
      in
      {
        formatter = pkgs.nixfmt;
        checks = {
          semgrep-package = pkgs.semgrep;
        };
        packages = {
          update-runtimes = runtimes.update-runtimes;
          prek = preCommit.prek;
        };
        devShells.default = pkgs.mkShell {
          packages = [
            runtimes.nodejs
            runtimes.pnpm
            pkgs.age
            pkgs.just
            pkgs.sops
            pkgs.typescript-language-server
          ]
          ++ preCommit.enabledPackages;
          shellHook = ''
            ${preCommit.shellHook}
            (
              set -e
              root="$(git rev-parse --show-toplevel)"
              mkdir -p "$root/.agents/skills"
              for skill in ${pkgs.lib.escapeShellArgs projectSkills}; do
                link="$root/.agents/skills/$(basename "$skill")"
                if [ -e "$link" ] && [ ! -L "$link" ]; then
                  echo "Skipping existing skill: $link" >&2
                  continue
                fi
                ln -sfn "$skill" "$link"
              done
            )
            echo "node: $(node -v)"
            echo "pnpm: $(pnpm -v)"
          '';
        };
        devShells.ci = pkgs.mkShell {
          packages = [
            runtimes.nodejs
            runtimes.pnpm
          ];
        };
      }
    );
}
