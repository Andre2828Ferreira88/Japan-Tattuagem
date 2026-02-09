window.TattooMapper = (function(){
  let points = null;

  async function load(){
    if(points) return points;
    const res = await fetch("data/body-points.json");
    points = await res.json();
    return points;
  }

  function getViewAsset(view, gender){
    const g = (gender === "male") ? "male" : "female";

    const map = {
      female: {
        front: "assets/img/body/female-front.png",
        back: "assets/img/body/female-back.png",
        arm: "assets/img/body/female-arm.png",
        chest: "assets/img/body/female-chest.png",
        shoulder: "assets/img/body/female-shoulder.png",
      },
      male: {
        front: "assets/img/body/male-front.png",
        back: "assets/img/body/male-back.png",
        arm: "assets/img/body/male-arm.png",
        chest: "assets/img/body/male-chest.png",
        shoulder: "assets/img/body/male-shoulder.png",
      }
    };

    return (map[g] && map[g][view]) ? map[g][view] : map.female.front;
  }

  return { load, getViewAsset };
})();
