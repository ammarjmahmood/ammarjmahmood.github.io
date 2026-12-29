import unittest
from wrench import move
I=[1,0,0,0,1,0,0,0,1];Z=[0]*6
class Test(unittest.TestCase):
 def test_offset(self):
  for a,b in zip(move([0,0,-10,1.05,0,0],[0,-105,190.5],I,Z),[0,0,-10,0,0,0]):self.assertAlmostEqual(a,b)
 def test_rotation(self):
  self.assertEqual(move([1,0,0,0,1,0],[0,0,0],[0,-1,0,1,0,0,0,0,1],Z),[0,1,0,-1,0,0])
 def test_bad(self):
  with self.assertRaises(ValueError):move(Z,[0]*3,[-1,0,0,0,1,0,0,0,1],Z)
 def test_tare(self):self.assertEqual(move([2]*6,[0,0,0],I,[2]*6),Z)
if __name__=='__main__':unittest.main()
