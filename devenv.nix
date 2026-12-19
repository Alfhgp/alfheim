{ pkgs, ... }:

{
  packages = with pkgs; [
    typescript-language-server
    vscode-json-languageserver
  ];

  dotenv.enable = true;
  
  languages.javascript = {
    enable = true;
    pnpm.enable = true;
  };
}
