# PenPen RPG v36.2 — Ah Pen
Apply the overlay over v36.1 or extract the complete build into a new folder. Keep your existing saves. Start Play PenPen RPG.bat and use localhost port 8000. No save migration or hosting change is required.

The approved v28 reference is in docs/ahpen-reference. The live adapter in dist/js/combat/ahpen-skills.js uses native stats and hit processing. World effects track the camera. Banana Kuji Kuji uses the viewport inset. The six original images are in dist/assets/skills/ahpen.

- Z Golden Fang adds a third stage at level 10 and fourth at 20. Continue within 700 ms of recovery. The four stages fire 1, 2, 5 and 1 shots with shared target caps of 1, 2, 3 and 5.
- X Crescent Tempest fires forward cone volleys.
- Hold V for Solar Piercer. Each volley spends 9 MP and prioritizes a boss. Releasing allows launched arrows to land.
- B Heavenly Quiver rains arrows from portals and stuns on the final line.
- A Windrunner cuts recovery by 15% and increases movement speed by 15%.
- S Sovereign’s Quiver increases projectile damage by 15%, visual size by 25% and Z/X capacity by one.
- D Banana Kuji Kuji features 15 animated family sprites and the giant banana finisher.
- C Gale Recoil jumps backward by default. Hold a direction to choose travel. The attack fires opposite travel. Costs 8 MP with a 1 second cooldown.
